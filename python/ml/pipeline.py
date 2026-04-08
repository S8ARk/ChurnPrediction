import joblib
import numpy as np
import os

class ChurnPredictor:
    def __init__(self):
        base_dir = os.path.dirname(os.path.dirname(__file__))
        self.models = {
            "lr": joblib.load(os.path.join(base_dir, "models_saved", "lr_model.pkl")),
            "dt": joblib.load(os.path.join(base_dir, "models_saved", "dt_model.pkl")),
            "rf": joblib.load(os.path.join(base_dir, "models_saved", "rf_model.pkl"))
        }
        self.feature_cols = joblib.load(os.path.join(base_dir, "models_saved", "feature_cols.pkl"))

    def predict(self, customer_features: dict) -> dict:
        row = [customer_features[col] for col in self.feature_cols]
        X = np.array(row).reshape(1, -1)

        results = {}
        for name, model in self.models.items():
            prob = model.predict_proba(X)[0][1]
            pred = int(model.predict(X)[0])
            results[name] = {
                "churn_probability": round(float(prob), 4),
                "churn_prediction": pred,
                "label": "CHURN" if pred == 1 else "RETAIN"
            }
        return results
