import os
import shutil
from fastapi import UploadFile, HTTPException
from datetime import datetime
from app.database.connection import get_database
from bson import ObjectId

UPLOAD_DIR = "uploads/tickets"

async def generate_ticket_id(db) -> str:
    year = datetime.utcnow().year
    count = await db.tickets.count_documents({})
    return f"STSU-{year}-{(count + 1):06d}"

async def create_welcome_ticket(user_id: str, email: str, name: str):
    db = get_database()
    ticket_id = await generate_ticket_id(db)
    ticket_doc = {
        "ticket_id": ticket_id,
        "title": f"Welcome & IT Onboarding for {name}",
        "description": "Automated ticket to ensure all portal credentials function correctly.",
        "category": "Account Access",
        "priority": "LOW",
        "status": "OPEN",
        "created_by": str(user_id),
        "assigned_to": None,
        "attachments": [],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    await db.tickets.insert_one(ticket_doc)
    return ticket_id

async def log_ticket_history(db, ticket_id: str, action: str, user_id: str, previous: str = None, new: str = None):
    history_entry = {
        "ticket_id": ticket_id,
        "action": action,
        "changed_by_id": user_id,
        "timestamp": datetime.utcnow(),
        "previous_value": previous,
        "new_value": new
    }
    await db.ticket_history.insert_one(history_entry)

async def handle_file_upload(ticket_id: str, file: UploadFile) -> dict:
    ticket_dir = os.path.join(UPLOAD_DIR, ticket_id)
    os.makedirs(ticket_dir, exist_ok=True)
    file_path = os.path.join(ticket_dir, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"filename": file.filename, "file_path": file_path, "uploaded_at": datetime.utcnow()}