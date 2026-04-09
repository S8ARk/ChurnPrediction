import pandas as pd
import json
import joblib
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix, roc_curve
from datetime import datetime

X_test = pd.read_csv("data/X_test.csv")
y_test = pd.read_csv("data/y_test.csv")["churn"]

models = {
    "lr": joblib.load("models_saved/lr_model.pkl"),
    "dt": joblib.load("models_saved/dt_model.pkl"),
    "rf": joblib.load("models_saved/rf_model.pkl")
}

model_names = {
    "lr": "Logistic Regression",
    "dt": "Decision Tree",
    "rf": "Random Forest"
}

evaluation = {
    "models": {},
    "test_set_size": len(y_test),
    "feature_count": X_test.shape[1],
    "generated_at": datetime.utcnow().isoformat()
}
roc_data = {}

for name, model in models.items():
    preds = model.predict(X_test)
    probs = model.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test, preds)
    prec = precision_score(y_test, preds, average="weighted", zero_division=0)
    rec = recall_score(y_test, preds, average="weighted", zero_division=0)
    f1 = f1_score(y_test, preds, average="weighted", zero_division=0)
    auc = roc_auc_score(y_test, probs)
    cm = confusion_matrix(y_test, preds).tolist()

    evaluation["models"][name] = {
        "name": model_names[name],
        "accuracy": acc,
        "precision": prec,
        "recall": rec,
        "f1": f1,
        "roc_auc": auc,
        "confusion_matrix": cm
    }

    fpr, tpr, _ = roc_curve(y_test, probs)
    roc_data[name] = {
        "fpr": fpr.tolist(),
        "tpr": tpr.tolist(),
        "auc": auc
    }

roc_data["baseline"] = {"fpr": [0, 1], "tpr": [0, 1]}

with open("data/evaluation.json", "w") as f:
    json.dump(evaluation, f, indent=2)

with open("data/roc_data.json", "w") as f:
    json.dump(roc_data, f, indent=2)

rf_model = models["rf"]
try:
    importances = rf_model.feature_importances_
    feature_names = X_test.columns.tolist()
    feature_importance = [
        {"name": name, "value": round(float(imp), 4)}
        for name, imp in zip(feature_names, importances)
    ]
    feature_importance.sort(key=lambda x: x["value"], reverse=True)
    with open("data/feature_importance.json", "w") as f:
        json.dump({"features": feature_importance}, f, indent=2)
except Exception as e:
    print(f"Skipping feature importance extraction: {e}")
