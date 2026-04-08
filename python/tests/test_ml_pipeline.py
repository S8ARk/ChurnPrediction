import json
import os
from ml.pipeline import ChurnPredictor

def load_metrics():
    path = os.path.join(os.path.dirname(__file__), "../data/evaluation.json")
    with open(path) as f:
        return json.load(f)["models"]

def test_logistic_regression_accuracy():
    metrics = load_metrics()
    assert metrics["lr"]["accuracy"] > 0.75

def test_random_forest_best_accuracy():
    metrics = load_metrics()
    assert metrics["rf"]["accuracy"] >= metrics["lr"]["accuracy"] - 0.05

def test_roc_auc_above_baseline():
    metrics = load_metrics()
    for model in ["lr", "dt", "rf"]:
        assert metrics[model]["roc_auc"] > 0.70

def test_evaluation_json_schema():
    metrics = load_metrics()
    for model in ["lr", "dt", "rf"]:
        for key in ["accuracy", "precision", "recall", "f1",
                    "roc_auc", "confusion_matrix"]:
            assert key in metrics[model]

def test_predictor_returns_all_models():
    predictor = ChurnPredictor()
    result = predictor.predict({
        "tenureNorm": 0.1, "monthlyChargesNorm": 0.5,
        "totalChargesNorm": 0.05,
        "contract_month_to_month": 1, "contract_one_year": 0,
        "contract_two_year": 0,
        "internet_dsl": 0, "internet_fiber": 1, "internet_none": 0
    })
    assert set(result.keys()) == {"lr", "dt", "rf"}
    for m in result.values():
        assert 0.0 <= m["churn_probability"] <= 1.0
        assert m["label"] in ["CHURN", "RETAIN"]
