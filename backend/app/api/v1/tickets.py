from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from app.models.schemas import TicketCreate, TicketUpdateStatus, TicketAssign
from app.database.connection import get_database
from app.authentication.dependencies import get_current_user, RoleChecker
from app.services.ticket_logic import generate_ticket_id, log_ticket_history, handle_file_upload
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/tickets", tags=["Tickets"])

@router.post("/new")
async def create_ticket(ticket: TicketCreate, current_user: dict = Depends(RoleChecker(["STUDENT", "FACULTY", "ADMIN"]))):
    db = get_database()
    ticket_id = await generate_ticket_id(db)
    
    doc = ticket.dict()
    doc.update({
        "ticket_id": ticket_id,
        "status": "OPEN",
        "created_by": current_user["id"],
        "creator_email": current_user.get("email"),
        "creator_name": current_user.get("full_name") or current_user.get("email"),
        "assigned_to": None,
        "assigned_to_email": None,
        "attachments": [],
        "resolution_notes": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    })
    
    await db.tickets.insert_one(doc)
    await log_ticket_history(db, ticket_id, "CREATED", current_user["id"])
    return {"message": "Ticket created successfully", "ticket_id": ticket_id}

@router.get("/my-tickets")
async def get_my_tickets(current_user: dict = Depends(RoleChecker(["STUDENT", "FACULTY", "ADMIN"]))):
    db = get_database()
    tickets = await db.tickets.find({"created_by": current_user["id"]}).sort("created_at", -1).to_list(200)
    for t in tickets:
        t["_id"] = str(t["_id"])
    return tickets

@router.get("/assigned")
async def get_assigned(current_user: dict = Depends(RoleChecker(["FACULTY", "ADMIN"]))):
    db = get_database()
    tickets = await db.tickets.find({"assigned_to": current_user["id"]}).sort("created_at", -1).to_list(200)
    for t in tickets:
        t["_id"] = str(t["_id"])
    return tickets

@router.get("/queue")
async def get_faculty_queue(current_user: dict = Depends(RoleChecker(["FACULTY", "ADMIN"]))):
    """Returns tickets assigned to this faculty OR all unassigned tickets waiting in queue."""
    db = get_database()
    query = {
        "$or": [
            {"assigned_to": current_user["id"]},
            {"assigned_to": None, "status": "OPEN"}
        ]
    }
    tickets = await db.tickets.find(query).sort("created_at", -1).to_list(300)
    for t in tickets:
        t["_id"] = str(t["_id"])
    return tickets

@router.get("/all")
async def get_all_tickets(current_user: dict = Depends(RoleChecker(["ADMIN", "FACULTY"]))):
    db = get_database()
    tickets = await db.tickets.find({}).sort("created_at", -1).to_list(500)
    for t in tickets:
        t["_id"] = str(t["_id"])
    return tickets

@router.get("/{ticket_id}")
async def get_ticket_details(ticket_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    ticket = await db.tickets.find_one({"ticket_id": ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    ticket["_id"] = str(ticket["_id"])
    return ticket

@router.put("/{ticket_id}/assign-self")
async def assign_self(ticket_id: str, current_user: dict = Depends(RoleChecker(["FACULTY", "ADMIN"]))):
    db = get_database()
    await db.tickets.update_one(
        {"ticket_id": ticket_id},
        {"$set": {
            "assigned_to": current_user["id"],
            "assigned_to_email": current_user.get("email"),
            "status": "IN PROGRESS",
            "updated_at": datetime.utcnow()
        }}
    )
    await log_ticket_history(db, ticket_id, "SELF_ASSIGNED", current_user["id"])
    return {"message": "Ticket assigned to you"}

@router.put("/{ticket_id}/assign")
async def assign_ticket(ticket_id: str, payload: TicketAssign, current_user: dict = Depends(RoleChecker(["ADMIN"]))):
    db = get_database()
    target_user = None
    try:
        target_user = await db.users.find_one({"_id": ObjectId(payload.faculty_id)})
    except Exception:
        target_user = await db.users.find_one({"email": payload.faculty_id})

    assignee_email = target_user["email"] if target_user else payload.faculty_id
    assignee_id = str(target_user["_id"]) if target_user else payload.faculty_id

    await db.tickets.update_one(
        {"ticket_id": ticket_id},
        {"$set": {
            "assigned_to": assignee_id,
            "assigned_to_email": assignee_email,
            "status": "ASSIGNED",
            "updated_at": datetime.utcnow()
        }}
    )
    await log_ticket_history(db, ticket_id, "ADMIN_ASSIGNED", current_user["id"])
    return {"message": f"Ticket assigned to {assignee_email}"}

@router.put("/{ticket_id}/status")
async def update_status(ticket_id: str, payload: TicketUpdateStatus, current_user: dict = Depends(RoleChecker(["ADMIN", "FACULTY"]))):
    db = get_database()
    update_data = {
        "status": payload.status,
        "updated_at": datetime.utcnow()
    }
    if payload.resolution_notes:
        update_data["resolution_notes"] = payload.resolution_notes
        update_data["resolved_by"] = current_user.get("email")

    await db.tickets.update_one({"ticket_id": ticket_id}, {"$set": update_data})
    await log_ticket_history(db, ticket_id, f"STATUS_CHANGE_{payload.status}", current_user["id"])
    return {"message": "Status updated successfully"}

@router.post("/{ticket_id}/upload")
async def upload_file(ticket_id: str, file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    db = get_database()
    attachment = await handle_file_upload(ticket_id, file)
    await db.tickets.update_one({"ticket_id": ticket_id}, {"$push": {"attachments": attachment}})
    return {"message": "Attachment uploaded successfully"}
