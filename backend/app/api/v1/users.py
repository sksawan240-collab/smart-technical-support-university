from fastapi import APIRouter, Depends
from app.database.connection import get_database
from app.authentication.dependencies import RoleChecker

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/all")
async def get_all_users(current_user: dict = Depends(RoleChecker(["ADMIN"]))):
    db = get_database()
    users = await db.users.find({}, {"password": 0}).to_list(500)
    for u in users: u["_id"] = str(u["_id"])
    return users