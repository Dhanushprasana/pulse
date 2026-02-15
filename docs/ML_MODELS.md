# Pulse ML Models: Train, Predict & Store in DB

This document describes all ML models used in Pulse, how to train them, run predictions, and store results in the database. All models are designed to run **standalone** (without backend/frontend).

---

## Overview

| Model | Location | Purpose | Outputs Stored In |
|-------|----------|---------|-------------------|
| **Risk Model** | `ml_engine/` | Triage risk (Low/Moderate/High) from patient vitals | `risk_model.joblib`, `model_metrics.json`, optionally DB |
| **Climate Forecast** | `data_engine/` | Forecast climate + triage load for next 15 days | `triage_forecast` table, `data/triage_forecast.json` |
| **Biomedical NER** | `ml_engine/` (Flask) | Extract symptoms/diseases from text | Used at inference only (no training) |

---

## Prerequisites

```bash
# From project root
cd pulse

# Python 3.9+
pip install pandas numpy scikit-learn joblib matplotlib seaborn
# For risk model synthetic data:
pip install sdv
# For climate forecast:
pip install sqlalchemy psycopg2-binary python-dotenv
# For NER (Flask app):
pip install flask transformers torch
```

**Environment:** Copy `backend/.env.example` to `backend/.env` and set `DATABASE_*` for DB storage.

---

## 1. Risk Model (Triage Predictions)

**Purpose:** Classify patient risk level (0=Low, 1=Moderate, 2=High) from vitals and symptoms.

### 1.1 File Locations

| File | Path | Description |
|------|------|-------------|
| Data | `ml_engine/synthetic_patients.csv` | Training data |
| Model | `ml_engine/risk_model.joblib` | Trained model |
| Metrics | `ml_engine/model_metrics.json` | Accuracy, confusion matrix, etc. |

### 1.2 Train (Standalone)

```bash
cd pulse
python ml_engine/generate_data.py   # Step 1: Generate synthetic data
python ml_engine/train_model.py     # Step 2: Train and save model
```

**Outputs:**
- `ml_engine/synthetic_patients.csv` – training data
- `ml_engine/risk_model.joblib` – model
- `ml_engine/model_metrics.json` – accuracy, CV scores, classification report

### 1.3 Predict (Standalone)

```bash
cd pulse
python -c "
import joblib
import pandas as pd
import os

SCRIPT_DIR = os.path.dirname(os.path.abspath('ml_engine/train_model.py'))
# Correct: load from ml_engine
model_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath('.'))), 'ml_engine', 'risk_model.joblib')
# Simpler when run from project root:
model = joblib.load('ml_engine/risk_model.joblib')
features = ['age','gender','bp','hr','temp','fever','cough','headache','chest_pain','shortness_of_breath','fatigue','diabetes','hypertension','asthma','heart_disease']
X = pd.DataFrame([[45,1,120,75,37.2,0,1,1,0,0,1,0,1,0,0]], columns=features)
pred = model.predict(X)[0]
proba = model.predict_proba(X)[0]
print('Risk:', ['Low','Moderate','High'][pred], '| Probabilities:', dict(zip(['Low','Moderate','High'], proba)))
"
```

Or use the Flask API: `POST http://localhost:5000/predict` with JSON body containing the feature keys.

### 1.4 Store Metrics in DB (Optional)

Run after training to persist metrics:

```bash
cd pulse
python scripts/store_model_metrics.py
```

---

## 2. Climate Forecast Model (PyTorch LSTM)

**Purpose:** Forecast temperature, rainfall, humidity for the next 15 days from where Copernicus/DB climate data ends. **Triage/risks are rule-based** (applied to forecasted climate).

### 2.1 File Locations

| File | Path | Description |
|------|------|-------------|
| Model | `data_engine/climate_model_pytorch.py` | PyTorch LSTM |
| Script | `data_engine/climate_forecast.py` | Train + predict + store |
| Input | DB `district_climate_metrics` only (no synthetic) | Copernicus climate |
| Models | `data_engine/models/climate_lstm_*.pt` | Saved PyTorch models |
| Output | `data/triage_forecast.json` | Forecast JSON |
| DB Table | `triage_forecast` | Stored predictions |

### 2.2 Train + Predict (Standalone)

```bash
cd pulse
pip install torch pandas numpy scikit-learn matplotlib sqlalchemy psycopg2-binary python-dotenv
python data_engine/train_climate_model.py --save-graphs   # Train + save eval graphs
python data_engine/climate_forecast.py [days] [--store-db]
# days: 1-15, default 15
```

**What it does:**
1. Loads climate data from DB only (no synthetic; requires Copernicus ingest first)
2. Trains PyTorch LSTM per district (temp, rain, humidity)
3. Forecasts from (latest_data_date + 1 day) for up to 15 days
4. **Rule-based** `compute_risks()` applied to forecasted climate
5. **Rule-based** `triage_load_forecast()` from risks
6. Saves to `data/triage_forecast.json`; optionally stores in `triage_forecast` table

### 2.3 Store Forecast in DB

Add `--store-db` when running (or call `store_triage_forecast_to_db()` from code):

```bash
cd pulse
python data_engine/climate_forecast.py 15 --store-db
```

This writes rows to the `triage_forecast` table (see schema below).

---

## 3. Biomedical NER (Document Extraction)

**Purpose:** Extract symptoms, diseases, medications from clinical text. No training; uses pre-trained `d4data/biomedical-ner-all`.

**Run:** Start Flask ML engine, then `POST http://localhost:5000/extract` with `file` (PDF/image).

---

## Database Schema

### `district_climate_metrics` (existing)
Historical climate data per district per date.

| Column | Type |
|--------|------|
| districtId | varchar |
| date | date |
| temperature | float |
| rainfall | float |
| humidity | float |
| risks | jsonb |
| createdAt | timestamp |

### `triage_forecast` (for storing forecasts)
Create with:
```bash
psql -U postgres -d pulse_db -f scripts/create_triage_forecast_table.sql
```
Or the `climate_forecast.py --store-db` creates it automatically.

```sql
CREATE TABLE IF NOT EXISTS triage_forecast (
    id SERIAL PRIMARY KEY,
    "districtId" VARCHAR NOT NULL,
    date DATE NOT NULL,
    temperature FLOAT,
    rainfall FLOAT,
    humidity FLOAT,
    risks JSONB,
    max_risk FLOAT,
    estimated_total_patients FLOAT,
    estimated_emergency FLOAT,
    estimated_urgent FLOAT,
    estimated_routine FLOAT,
    "forecastRunAt" TIMESTAMP DEFAULT NOW(),
    UNIQUE("districtId", date)
);
```

### `model_metadata` (optional, for risk model metrics)
```sql
CREATE TABLE IF NOT EXISTS model_metadata (
    id SERIAL PRIMARY KEY,
    model_name VARCHAR NOT NULL,
    version VARCHAR,
    accuracy FLOAT,
    metrics JSONB,
    "trainedAt" TIMESTAMP DEFAULT NOW()
);
```

---

## Jupyter Notebooks (Runnable Paths)

Each notebook starts with a **path resolution cell** that works from project root or `notebooks/`:

```python
import os
_cwd = os.path.abspath(os.getcwd())
if os.path.basename(_cwd) == "notebooks":
    PROJECT_ROOT = os.path.dirname(_cwd)
elif os.path.exists(os.path.join(_cwd, "ml_engine")):
    PROJECT_ROOT = _cwd
else:
    _parent = os.path.dirname(_cwd)
    PROJECT_ROOT = _parent if os.path.exists(os.path.join(_parent, "ml_engine")) else _cwd
```

**Run notebooks:** Start Jupyter from project root (`cd pulse && jupyter notebook`) or from `notebooks/`.

| Notebook | Path | Purpose |
|----------|------|---------|
| AI_Symptom_Triage | `notebooks/AI_Symptom_Triage.ipynb` | NER, vitals extraction, risk model training + graphs |
| Risk_Model_Training | `notebooks/Risk_Model_Training.ipynb` | Full risk model pipeline with graphs |
| Climate_Data_Analytics | `notebooks/Climate_Data_Analytics.ipynb` | Climate risk model, forecast, triage load graphs |

---

## Quick Reference: Standalone Commands

```bash
# From project root (pulse/)
cd pulse

# 1. Risk Model
python ml_engine/generate_data.py
python ml_engine/train_model.py

# 2. Climate Forecast (and store in DB)
python data_engine/climate_forecast.py 15 --store-db

# 3. ML Engine (Flask - for API predictions)
python ml_engine/app.py
```

---

## Environment Variables

| Variable | Used By | Description |
|----------|---------|-------------|
| DATABASE_HOST | data_engine, sync_db | PostgreSQL host |
| DATABASE_PORT | data_engine, sync_db | PostgreSQL port |
| DATABASE_USER | data_engine, sync_db | PostgreSQL user |
| DATABASE_PASSWORD | data_engine, sync_db | PostgreSQL password |
| DATABASE_NAME | data_engine, sync_db | Database name (pulse_db) |
| OLLAMA_URL | ml_engine/app.py | Ollama URL for LLM |
| FLASK_URL | backend | ML Engine API URL |
