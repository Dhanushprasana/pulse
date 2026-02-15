from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os
import sys
import pandas as pd
from doc_processor import DocumentProcessor
import requests
import json
import uuid

import re
from transformers import pipeline

app = Flask(__name__)
CORS(app)

# Load Biomedical NER Model (Global initialization to avoid re-loading)
print("Initializing Biomedical NER Model (d4data/biomedical-ner-all)...")
ner_pipeline = pipeline(
    "ner",
    model="d4data/biomedical-ner-all",
    aggregation_strategy="simple"
)

# Load model - path relative to ml_engine directory
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(SCRIPT_DIR, "risk_model.joblib")
MODEL_METRICS_PATH = os.path.join(SCRIPT_DIR, "model_metrics.json")
model = None
model_metrics = {}

# Expected features for validation
REQUIRED_FEATURES = ["age", "gender", "bp", "hr", "temp", "fever", "cough", "headache", "chest_pain", "shortness_of_breath", "fatigue", "diabetes", "hypertension", "asthma", "heart_disease"]
VALID_RANGES = {
    "age": (0, 120),
    "bp": (60, 250),
    "hr": (30, 220),
    "temp": (34.0, 43.0),
}

def load_ml_model():
    global model, model_metrics
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print("ML model loaded successfully.")
        if os.path.exists(MODEL_METRICS_PATH):
            with open(MODEL_METRICS_PATH, "r") as f:
                model_metrics = json.load(f)
    else:
        print(f"Warning: {MODEL_PATH} not found. Prediction endpoint will be disabled.")

def validate_input(data):
    """Validate and sanitize prediction input. Returns (valid, sanitized_data, errors)."""
    errors = []
    sanitized = {}
    for f in REQUIRED_FEATURES:
        val = data.get(f, 0)
        if f == "gender" and isinstance(val, str):
            val = 0 if val.lower() == "male" else 1
        elif f in VALID_RANGES:
            try:
                val = float(val) if f != "age" else int(float(val))
                lo, hi = VALID_RANGES[f]
                if val < lo or val > hi:
                    errors.append(f"{f} out of range [{lo}-{hi}]: {val}")
                val = max(lo, min(hi, val))
            except (TypeError, ValueError):
                errors.append(f"Invalid {f}: {val}")
        elif isinstance(val, (int, float)):
            val = max(0, min(1, int(val))) if f in ["fever", "cough", "headache", "chest_pain", "shortness_of_breath", "fatigue", "diabetes", "hypertension", "asthma", "heart_disease"] else val
        sanitized[f] = val
    return len(errors) == 0, sanitized, errors

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "model_loaded": model is not None})

@app.route('/metrics', methods=['GET'])
def get_metrics():
    """Return model accuracy, validation stats, and confidence info."""
    return jsonify({
        "model_loaded": model is not None,
        "accuracy": model_metrics.get("accuracy"),
        "classification_report": model_metrics.get("classification_report"),
        "confidence_threshold": 0.6,
        "risk_labels": ["Low", "Moderate", "High"],
    })

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({"error": "Model not loaded"}), 503

    try:
        data = request.json or {}
        valid, sanitized, errors = validate_input(data)
        
        features = REQUIRED_FEATURES
        input_data = [sanitized[f] for f in features]
        input_df = pd.DataFrame([input_data], columns=features)
        
        prediction = int(model.predict(input_df)[0])
        probabilities = model.predict_proba(input_df)[0].tolist()
        confidence = float(max(probabilities))
        
        risk_labels = ["Low", "Moderate", "High"]
        risk_level = risk_labels[prediction]
        confidence_level = "high" if confidence >= 0.7 else ("medium" if confidence >= 0.5 else "low")
        
        suggestions = ["Consult a professional before making any changes to your health plan."]
        if risk_level == "High":
            suggestions = ["Seek emergency care immediately.", "Avoid physical exertion.", "Contact emergency services if breathing becomes difficult."]
        elif risk_level == "Moderate":
            suggestions = ["Schedule an appointment with a specialist.", "Monitor your vitals closely.", "Ensure you are staying hydrated."]
        else:
            suggestions = ["Continue to monitor for new symptoms.", "Rest and stay hydrated.", "Consult your primary care physician if symptoms persist."]

        result = {
            "risk_score": prediction,
            "priority": risk_level,
            "probabilities": probabilities,
            "probability_per_class": {risk_labels[i]: round(probabilities[i], 4) for i in range(len(risk_labels))},
            "confidence": round(confidence, 4),
            "confidence_level": confidence_level,
            "suggestions": suggestions,
            "validation": {"valid": valid, "warnings": errors} if errors else {"valid": True, "warnings": []},
        }
        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 400


# Climate & Triage Forecast (calls data_engine)
def _run_climate_forecast(days_ahead=14, districts=None):
    """Run climate forecast and triage load prediction."""
    try:
        data_engine_path = os.path.join(os.path.dirname(SCRIPT_DIR), "data_engine")
        if data_engine_path not in sys.path:
            sys.path.insert(0, data_engine_path)
        from climate_forecast import run_forecast
        return run_forecast(days_ahead=int(days_ahead), districts=districts or None)
    except Exception as e:
        print(f"Climate forecast error: {e}")
        return None


def clean_nan_values(obj):
    """Recursively replace NaN and Inf values with None/null."""
    import math
    if isinstance(obj, dict):
        return {k: clean_nan_values(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [clean_nan_values(v) for v in obj]
    elif isinstance(obj, float):
        if math.isnan(obj) or math.isinf(obj):
            return None
        return obj
    else:
        return obj


@app.route('/forecast/triage', methods=['GET'])
def forecast_triage():
    """
    Forecast triage load for next 15 days from where climate data is unavailable.
    Query params: days (default 15, max 15), districts (comma-separated).
    """
    try:
        days = request.args.get("days", 15, type=int)
        days = min(15, max(1, days))
        districts_arg = request.args.get("districts")
        districts = districts_arg.split(",") if districts_arg else None
        result = _run_climate_forecast(days_ahead=days, districts=districts)
        if result is None:
            return jsonify({"error": "Forecast failed"}), 500
        # Clean NaN values before returning
        result = clean_nan_values(result)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Document Extraction Logic
doc_processor = DocumentProcessor()
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")

# Hybrid Extraction Pipeline implemented below

def extract_vitals_regex(text):
    vitals = {}
    
    # Blood Pressure (e.g. 120/80)
    bp = re.search(r'(\d{2,3}/\d{2,3})', text)
    if bp: vitals["bp"] = bp.group(1)
    
    # Heart Rate (e.g. HR: 72 or heart rate: 72)
    hr = re.search(r'(heart rate|hr)[:\s]*(\d{2,3})', text, re.I)
    if hr: vitals["hr"] = int(hr.group(2))
    
    # Temperature (e.g. Temp: 98.6 or 37.0)
    temp = re.search(r'(temp|temperature)[:\s]*(\d{2,3}\.?\d?)', text, re.I)
    if temp: vitals["temp"] = float(temp.group(2))
    
    return vitals

def extract_entities_ner(text):
    results = ner_pipeline(text)
    
    conditions = []
    medications = []
    symptoms = []
    
    # Mapping model labels to our structure
    # DISEASE -> conditions
    # CHEMICAL -> medications
    # SYMPTOM -> symptoms
    for r in results:
        label = r["entity_group"]
        word = r["word"]
        
        if label in ["DISEASE"]:
            conditions.append(word)
        elif label in ["CHEMICAL"]:
            medications.append(word)
        elif label in ["SYMPTOM"]:
            symptoms.append(word)
            
    return {
        "conditions": list(set(conditions)),
        "medications": list(set(medications)),
        "symptoms": list(set(symptoms))
    }

@app.route('/extract', methods=['POST'])
def extract_document():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    # Save temp file
    temp_dir = "../data/temp"
    os.makedirs(temp_dir, exist_ok=True)
    file_path = os.path.join(temp_dir, f"{uuid.uuid4()}_{file.filename}")
    file.save(file_path)

    try:
        # 1. Extract raw text
        raw_text = doc_processor.extract_text(file_path)
        
        # 2. Extract structured data using Specialized NER and Regex
        vitals_rx = extract_vitals_regex(raw_text)
        entities_ner = extract_entities_ner(raw_text)
        
        # 3. Use LLM to structure data (as a fallback or for higher-level reasoning like age/gender)
        structured_llm = structure_medical_text(raw_text)
        
        # 4. Merge results (NER/Regex prioritized for clinical entities)
        final_data = {
            "age": structured_llm.get("age"),
            "gender": structured_llm.get("gender"),
            "symptoms": list(set(entities_ner["symptoms"] + structured_llm.get("symptoms", []))),
            "vitals": {
                "bp": vitals_rx.get("bp") or structured_llm.get("vitals", {}).get("bp"),
                "hr": vitals_rx.get("hr") or structured_llm.get("vitals", {}).get("hr"),
                "temp": vitals_rx.get("temp") or structured_llm.get("vitals", {}).get("temp")
            },
            "diagnosis": list(set(entities_ner["conditions"] + structured_llm.get("diagnosis", []))),
            "medications": list(set(entities_ner["medications"] + structured_llm.get("medications", []))),
            "allergies": structured_llm.get("allergies", [])
        }
        
        return jsonify(final_data)

    except Exception as e:
        print(f"Extraction Pipeline Failed: {e}")
        return jsonify({"error": str(e)}), 500
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)

def structure_medical_text(text):
    prompt = f"""
    You are a clinical NLP assistant. Extract medical information from the following text and return it in a structured JSON format.
    
    Text:
    {text}
    
    Respond ONLY with JSON using this schema:
    {{
      "age": null,
      "gender": "Male/Female/Unknown",
      "symptoms": ["symptom1", "symptom2"],
      "vitals": {{
        "bp": "string (e.g. 120/80)",
        "hr": number,
        "temp": number
      }},
      "diagnosis": ["condition1", "condition2"],
      "medications": ["med1", "med2"],
      "allergies": ["allergy1"]
    }}
    
    If information is missing, use null or an empty list.
    """

    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": "mistral",
                "prompt": prompt,
                "stream": False,
                "format": "json"
            }
        )
        
        if response.status_code == 200:
            result_text = response.json().get("response", "{}")
            # Try to find JSON in the response if it's wrapped in text
            try:
                # Basic cleaning if LLM adds markdown or fluff
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0]
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0]
                
                return json.loads(result_text.strip())
            except Exception as e:
                print(f"JSON parsing error: {e}. Raw: {result_text}")
                return {"error": "Invalid structured data from LLM", "raw": result_text}
        else:
            return {"error": f"Ollama error: {response.status_code}"}
    except Exception as e:
        print(f"Exception in structure_medical_text: {e}")
        return {"error": f"Structuring failed: {str(e)}"}
if __name__ == "__main__":
    load_ml_model()
    print("Flask server starting on http://0.0.0.0:5000")
    print("NER model loading...")
    app.run(port=5000, host='0.0.0.0', debug=False)
