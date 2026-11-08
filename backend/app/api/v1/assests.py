from fastapi import APIRouter, Depends
from app.database.connection import get_database
from app.authentication.dependencies import RoleChecker
from app.models.schemas import AssetCreate
from datetime import datetime

router = APIRouter(prefix="/assets", tags=["Assets"])

@router.post("/")
async def create_asset(asset: AssetCreate, current_user: dict = Depends(RoleChecker(["ADMIN", "FACULTY"]))):
    db = get_database()
    doc = asset.dict()
    doc.update({"added_by": current_user["id"], "created_at": datetime.utcnow()})
    await db.assets.insert_one(doc)
    return {"message": "Asset added"}

@router.get("/")
async def list_assets(current_user: dict = Depends(RoleChecker(["ADMIN", "FACULTY", "STUDENT"]))):
    db = get_database()
    assets = await db.assets.find({}).to_list(500)
    for a in assets: a["_id"] = str(a["_id"])
    return assets