from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import predict, models, analytics, data
from ml.pipeline import ChurnPredictor
import json

app = FastAPI(title="ChurnSight API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    app.state.predictor = ChurnPredictor()
    with open("data/stats.json") as f:
        app.state.stats = json.load(f)
    with open("data/evaluation.json") as f:
        app.state.evaluation = json.load(f)
    with open("data/roc_data.json") as f:
        app.state.roc_data = json.load(f)
    with open("data/feature_importance.json") as f:
        app.state.feature_importance = json.load(f)

app.include_router(predict.router,   prefix="/api")
app.include_router(models.router,    prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(data.router,      prefix="/api")

@app.get("/api/health")
def health():
    return {"status": "ok", "models_loaded": True}
