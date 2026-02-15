import pandas as pd
import json
import os
import joblib
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

def train_risk_model():
    """
    Trains a Random Forest classifier on synthetic patient data.
    Saves model, accuracy metrics, and classification report for validation.
    """
    data_path = os.path.join(SCRIPT_DIR, "synthetic_patients.csv")
    if not os.path.exists(data_path):
        print(f"Error: {data_path} not found. Run generate_data.py first.")
        return

    print("Loading synthetic data...")
    df = pd.read_csv(data_path)
    
    features = ["age", "gender", "bp", "hr", "temp", "fever", "cough", "headache", "chest_pain", "shortness_of_breath", "fatigue", "diabetes", "hypertension", "asthma", "heart_disease"]
    target = "risk_level"
    
    X = df[features]
    y = df[target]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Random Forest Classifier...")
    model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    cv_scores = cross_val_score(model, X_train, y_train, cv=5)
    
    print(f"Model Accuracy: {accuracy:.4f}")
    print(f"5-Fold CV Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
    print("\nClassification Report:")
    report = classification_report(y_test, y_pred, output_dict=True, target_names=["Low", "Moderate", "High"])
    print(classification_report(y_test, y_pred, target_names=["Low", "Moderate", "High"]))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    model_path = os.path.join(SCRIPT_DIR, "risk_model.joblib")
    joblib.dump(model, model_path)
    print(f"Model saved to {model_path}")
    
    metrics = {
        "accuracy": round(accuracy, 4),
        "cv_mean": round(float(cv_scores.mean()), 4),
        "cv_std": round(float(cv_scores.std()), 4),
        "classification_report": {k: {kk: round(vv, 4) if isinstance(vv, float) else vv for kk, vv in v.items()} if isinstance(v, dict) else v for k, v in report.items()},
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
    }
    metrics_path = os.path.join(SCRIPT_DIR, "model_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"Metrics saved to {metrics_path}")

if __name__ == "__main__":
    train_risk_model()
