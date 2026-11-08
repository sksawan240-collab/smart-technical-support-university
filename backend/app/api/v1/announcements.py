from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.database.connection import get_database
from app.authentication.dependencies import get_current_user, RoleChecker

router = APIRouter(prefix="/announcements", tags=["Announcements"])

class AnnouncementCreate(BaseModel):
    message: str
    priority: Optional[str] = "NORMAL"
    title: Optional[str] = "Campus IT Alert"

@router.get("/active")
async def get_active_announcements():
    db = get_database()
    if db is None:
        return []
    announcements = await db.announcements.find({}).sort("created_at", -1).to_list(10)
    for a in announcements:
        a["_id"] = str(a["_id"])
    return announcements

@router.post("/", dependencies=[Depends(RoleChecker(["ADMIN"]))])
async def create_announcement(payload: AnnouncementCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    doc = {
        "title": payload.title,
        "message": payload.message,
        "priority": payload.priority,
        "created_by": current_user["email"],
        "created_at": datetime.utcnow()
    }
    result = await db.announcements.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return {"message": "Announcement broadcasted successfully", "announcement": doc}

