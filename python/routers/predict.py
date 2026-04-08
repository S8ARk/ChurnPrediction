from fastapi import APIRouter, Request
from pydantic import BaseModel
from services.cpp_bridge import process_single_customer

router = APIRouter()

class CustomerInput(BaseModel):
    tenure: int
    monthlyCharges: float
    totalCharges: float
    contract: str
    internetService: str
    paymentMethod: str

@router.post("/predict")
async def predict_churn(request: Request, customer: CustomerInput):
    customer_dict = customer.dict()
    customer_dict["customerID"] = "temp"
    customer_dict["churn"] = "No"

    normalized = process_single_customer(customer_dict)
    
    predictor = request.app.state.predictor
    predictions = predictor.predict(normalized)
    
    churn_count = sum(1 for m in predictions.values() if m["churn_prediction"] == 1)
    consensus = "CHURN" if churn_count >= 2 else "RETAIN"
    highest_prob = max((m["churn_probability"], k) for k, m in predictions.items())

    return {
        "status": "ok",
        "data": {
            "predictions": predictions,
            "consensus": consensus,
            "highest_probability": highest_prob[0],
            "highest_probability_model": highest_prob[1],
            "input_features": customer_dict
        }
    }
