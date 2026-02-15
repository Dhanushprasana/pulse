import pandas as pd
import numpy as np
import os
from sdv.single_table import CTGANSynthesizer
from sdv.metadata import SingleTableMetadata

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

def create_seed_data():
    """
    Creates a small seed dataset with logical relationships between symptoms and risk levels.
    """
    seed_records = [
        # High Risk
        {"age": 65, "gender": 0, "bp": 180, "hr": 110, "temp": 38.5, "fever": 1, "cough": 1, "headache": 1, "chest_pain": 1, "shortness_of_breath": 1, "fatigue": 1, "diabetes": 1, "hypertension": 1, "asthma": 0, "heart_disease": 1, "risk_level": 2},
        {"age": 30, "gender": 1, "bp": 130, "hr": 140, "temp": 39.5, "fever": 1, "cough": 0, "headache": 1, "chest_pain": 1, "shortness_of_breath": 1, "fatigue": 1, "diabetes": 0, "hypertension": 0, "asthma": 1, "heart_disease": 0, "risk_level": 2},
        
        # Moderate Risk
        {"age": 45, "gender": 0, "bp": 135, "hr": 85, "temp": 37.8, "fever": 1, "cough": 1, "headache": 1, "chest_pain": 0, "shortness_of_breath": 0, "fatigue": 1, "diabetes": 0, "hypertension": 1, "asthma": 0, "heart_disease": 0, "risk_level": 1},
        {"age": 35, "gender": 1, "bp": 125, "hr": 90, "temp": 38.2, "fever": 1, "cough": 1, "headache": 0, "chest_pain": 0, "shortness_of_breath": 0, "fatigue": 1, "diabetes": 0, "hypertension": 0, "asthma": 1, "heart_disease": 0, "risk_level": 1},
        
        # Low Risk
        {"age": 22, "gender": 0, "bp": 110, "hr": 70, "temp": 36.6, "fever": 0, "cough": 0, "headache": 1, "chest_pain": 0, "shortness_of_breath": 0, "fatigue": 0, "diabetes": 0, "hypertension": 0, "asthma": 0, "heart_disease": 0, "risk_level": 0},
        {"age": 28, "gender": 1, "bp": 115, "hr": 72, "temp": 36.8, "fever": 0, "cough": 1, "headache": 0, "chest_pain": 0, "shortness_of_breath": 0, "fatigue": 1, "diabetes": 0, "hypertension": 0, "asthma": 0, "heart_disease": 0, "risk_level": 0},
    ]
    
    # Expand seed data with some random variations while preserving logic
    for _ in range(50):
        # High Risk variations
        r = seed_records[np.random.choice([0, 1])].copy()
        r["age"] = np.random.randint(55, 85)
        r["bp"] = np.random.randint(150, 200)
        seed_records.append(r)
        
        # Low Risk variations
        r = seed_records[np.random.choice([4, 5])].copy()
        r["age"] = np.random.randint(18, 40)
        r["bp"] = np.random.randint(100, 130)
        seed_records.append(r)
        
    return pd.DataFrame(seed_records)

def generate_synthetic_data(num_records=5000):
    print(f"Creating seed dataset...")
    df = create_seed_data()
    
    print(f"Detecting metadata...")
    metadata = SingleTableMetadata()
    metadata.detect_from_dataframe(data=df)
    
    print(f"Training CTGAN Synthesizer on seed data...")
    synthesizer = CTGANSynthesizer(metadata, epochs=50) # Reduced epochs for speed
    synthesizer.fit(df)
    
    print(f"Generating {num_records} synthetic records...")
    synthetic_df = synthesizer.sample(num_rows=num_records)
    
    # Post-process for consistency
    binary_cols = ["fever", "cough", "headache", "chest_pain", "shortness_of_breath", "fatigue", "diabetes", "hypertension", "asthma", "heart_disease", "gender"]
    for col in binary_cols:
         if col in synthetic_df.columns:
            synthetic_df[col] = synthetic_df[col].apply(lambda x: 1 if x > 0.5 else 0)
        
    synthetic_df["risk_level"] = synthetic_df["risk_level"].clip(0, 2).round().astype(int)
    
    out_path = os.path.join(SCRIPT_DIR, "synthetic_patients.csv")
    synthetic_df.to_csv(out_path, index=False)
    print(f"Synthetic data saved to {out_path}")

if __name__ == "__main__":
    generate_synthetic_data()
