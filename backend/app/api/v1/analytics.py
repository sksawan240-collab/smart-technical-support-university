from fastapi import APIRouter, Depends
from app.database.connection import get_database
from app.authentication.dependencies import RoleChecker
from app.models.schemas import AdminMetricsResponse

router = APIRouter(prefix="/admin", tags=["Analytics"])

@router.get("/metrics", response_model=AdminMetricsResponse)
async def get_metrics(current_user: dict = Depends(RoleChecker(["ADMIN"]))):
    db = get_database()
    total_users = await db.users.count_documents({})
    critical_tickets = await db.tickets.count_documents({"priority": "CRITICAL", "status": {"$ne": "RESOLVED"}})
    
    pipeline = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    status_counts = await db.tickets.aggregate(pipeline).to_list(None)
    status_dict = {item["_id"]: item["count"] for item in status_counts}
    
    return {
        "total_users": total_users,
        "open_tickets": status_dict.get("OPEN", 0) + status_dict.get("ASSIGNED", 0),
        "critical_tickets": critical_tickets,
        "avg_resolution": 4.5,
        "resolved_tickets": status_dict.get("RESOLVED", 0) + status_dict.get("CLOSED", 0)
    }