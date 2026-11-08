from fastapi import APIRouter, Depends, HTTPException
from app.database.connection import get_database
from app.authentication.dependencies import RoleChecker, get_current_user
from datetime import datetime
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/assets", tags=["Assets"])

class AssetCreatePayload(BaseModel):
    name: str
    type: str
    location: str
    status: Optional[str] = "ACTIVE"
    specifications: Optional[str] = ""

class AssetUpdateStatusPayload(BaseModel):
    status: str

@router.post("/")
async def create_asset(asset: AssetCreatePayload, current_user: dict = Depends(RoleChecker(["ADMIN", "FACULTY"]))):
    db = get_database()
    doc = asset.dict()
    doc.update({
        "added_by": current_user.get("email") or current_user.get("id"),
        "created_at": datetime.utcnow()
    })
    res = await db.assets.insert_one(doc)
    doc["_id"] = str(res.inserted_id)
    return {"message": "Asset added successfully", "asset": doc}

@router.get("/")
async def list_assets(current_user: dict = Depends(get_current_user)):
    db = get_database()
    if db is None:
        return []
    assets = await db.assets.find({}).sort("created_at", -1).to_list(500)
    for a in assets:
        a["_id"] = str(a["_id"])
    return assets

@router.put("/{asset_id}/status")
async def update_asset_status(asset_id: str, payload: AssetUpdateStatusPayload, current_user: dict = Depends(RoleChecker(["ADMIN", "FACULTY"]))):
    db = get_database()
    from bson import ObjectId
    try:
        query = {"_id": ObjectId(asset_id)}
    except Exception:
        query = {"name": asset_id}
    await db.assets.update_one(query, {"$set": {"status": payload.status, "updated_at": datetime.utcnow()}})
    return {"message": "Asset status updated"}
