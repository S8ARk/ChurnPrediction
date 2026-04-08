from fastapi import APIRouter, Request

router = APIRouter()

@router.get("/models/compare")
async def compare_models(request: Request):
    return {"status": "ok", "data": request.app.state.evaluation}
