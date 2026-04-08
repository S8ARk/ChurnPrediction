from fastapi.testclient import TestClient
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from main import app

def test_health():
    with TestClient(app) as client:
        r = client.get("/api/health")
        assert r.status_code == 200
        assert r.json()["status"] == "ok"

def test_predict_valid_customer():
    payload = {
        "tenure": 5, "monthlyCharges": 70.50, "totalCharges": 352.50,
        "contract": "Month-to-month", "internetService": "Fiber optic",
        "paymentMethod": "Electronic check"
    }
    with TestClient(app) as client:
        r = client.post("/api/predict", json=payload)
        assert r.status_code == 200
        data = r.json()["data"]
        assert "predictions" in data
        assert set(data["predictions"].keys()) == {"lr", "dt", "rf"}
        assert 0.0 <= data["predictions"]["lr"]["churn_probability"] <= 1.0

def test_models_compare_schema():
    with TestClient(app) as client:
        r = client.get("/api/models/compare")
        assert r.status_code == 200
        models = r.json()["data"]["models"]
        for m in ["lr", "dt", "rf"]:
            assert "accuracy" in models[m]
            assert "roc_auc" in models[m]

def test_analytics_summary_schema():
    with TestClient(app) as client:
        r = client.get("/api/analytics/summary")
        assert r.status_code == 200
        data = r.json()["data"]
        assert "churn_rate" in data["dataset"]
        assert "1_12" in data["tenure_buckets"]

def test_data_explore_pagination():
    with TestClient(app) as client:
        r = client.get("/api/data/explore?page=1&page_size=10")
        assert r.status_code == 200
        data = r.json()["data"]
        assert len(data["rows"]) <= 10
        assert data["total"] > 0
