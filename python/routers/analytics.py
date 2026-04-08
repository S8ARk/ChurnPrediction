from fastapi import APIRouter, Request

router = APIRouter()

@router.get("/analytics/summary")
async def get_summary(request: Request):
    return {"status": "ok", "data": request.app.state.stats}

@router.get("/analytics/roc")
async def get_roc(request: Request):
    return {"status": "ok", "data": request.app.state.roc_data}
