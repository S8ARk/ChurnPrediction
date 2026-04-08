from fastapi import APIRouter, Request, Query
import pandas as pd
import math
import os

router = APIRouter()

@router.get("/data/explore")
async def explore_data(page: int = 1, page_size: int = Query(50, alias="page_size"), search: str = ""):
    file_path = os.path.join(os.path.dirname(__file__), "../data/telco_clean.csv")
    df = pd.read_csv(file_path)
    
    if search:
        df = df[df["customerID"].astype(str).str.contains(search, case=False, na=False)]
    
    total = len(df)
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    
    start = (page - 1) * page_size
    end = start + page_size
    
    rows = df.iloc[start:end].to_dict(orient="records")
    
    return {
        "status": "ok",
        "data": {
            "rows": rows,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages
        }
    }
