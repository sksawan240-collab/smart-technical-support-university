import asyncio
import logging
from datetime import datetime
from app.database.connection import get_database, connect_to_mongo
from app.authentication.jwt_handler import get_password_hash

logger = logging.getLogger(__name__)

async def setup_database():
    """Initializes collections, indexes, and seeds default accounts."""
    db = get_database()
    if db is None:
        logger.warning("Database connection not ready for initialization.")
        return

    try:
        # 1. Create Indexes
        await db.users.create_index("email", unique=True)
        await db.tickets.create_index("ticket_id", unique=True)
        await db.tickets.create_index("created_by")
        await db.tickets.create_index("status")
        await db.assets.create_index("status")
        logger.info("MongoDB indexes verified.")

        # 2. Seed Default Admin User if not exists
        admin = await db.users.find_one({"email": "admin@stsu.edu"})
        if not admin:
            admin_doc = {
                "full_name": "System Administrator",
                "email": "admin@stsu.edu",
                "password": get_password_hash("Admin@123"),
                "role": "ADMIN",
                "department": "Central Information Technology",
                "phone_number": "+1-800-555-0199",
                "is_verified": True,
                "created_at": datetime.utcnow()
            }
            await db.users.insert_one(admin_doc)
            logger.info("Seeded default Admin: admin@stsu.edu / Admin@123")

        # 3. Seed Default Faculty User if not exists
        faculty = await db.users.find_one({"email": "faculty@stsu.edu"})
        if not faculty:
            faculty_doc = {
                "full_name": "Dr. Sarah Jenkins",
                "email": "faculty@stsu.edu",
                "password": get_password_hash("Faculty@123"),
                "role": "FACULTY",
                "department": "Computer Science & Engineering",
                "faculty_id": "FAC-2026-104",
                "designation": "Associate Professor",
                "phone_number": "+1-800-555-0144",
                "is_verified": True,
                "created_at": datetime.utcnow()
            }
            await db.users.insert_one(faculty_doc)
            logger.info("Seeded default Faculty: faculty@stsu.edu / Faculty@123")

        # 4. Seed Default Student User if not exists
        student = await db.users.find_one({"email": "student@stsu.edu"})
        if not student:
            student_doc = {
                "full_name": "Alex Rivera",
                "email": "student@stsu.edu",
                "password": get_password_hash("Student@123"),
                "role": "STUDENT",
                "department": "Information Technology",
                "student_id": "STU-2026-8841",
                "course": "BTech Computer Science",
                "phone_number": "+1-800-555-0188",
                "is_verified": True,
                "created_at": datetime.utcnow()
            }
            res = await db.users.insert_one(student_doc)
            student_id = str(res.inserted_id)

            # Sample ticket for student
            sample_ticket = {
                "ticket_id": f"STSU-{datetime.utcnow().year}-000001",
                "title": "Lab 402 Workstation GPU Driver Crash",
                "description": "Workstation #14 screen artifacting during CUDA deep learning practical lab.",
                "category": "Hardware / Lab",
                "priority": "HIGH",
                "status": "OPEN",
                "created_by": student_id,
                "assigned_to": None,
                "attachments": [],
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
            await db.tickets.insert_one(sample_ticket)
            logger.info("Seeded default Student: student@stsu.edu / Student@123 and sample ticket")

        # 5. Seed Sample Assets if collection empty
        asset_count = await db.assets.count_documents({})
        if asset_count == 0:
            sample_assets = [
                {"name": "Dell Precision 5820 Tower", "type": "Workstation", "location": "Lab 402, Desk 14", "status": "ACTIVE", "created_at": datetime.utcnow()},
                {"name": "Cisco Catalyst 9300 Switch", "type": "Network", "location": "Server Room B", "status": "ACTIVE", "created_at": datetime.utcnow()},
                {"name": "Epson PowerLite Laser Projector", "type": "AV Equipment", "location": "Auditorium Hall 1", "status": "MAINTENANCE", "created_at": datetime.utcnow()},
                {"name": "Nvidia RTX 4090 Compute Node", "type": "GPU Cluster", "location": "Data Center Rack 04", "status": "ACTIVE", "created_at": datetime.utcnow()}
            ]
            await db.assets.insert_many(sample_assets)
            logger.info("Seeded sample campus infrastructure assets.")

    except Exception as e:
        logger.error(f"Error during database initialization: {e}")

if __name__ == "__main__":
    async def main():
        await connect_to_mongo()
        await setup_database()
        print("MongoDB complete setup and seeding finished successfully!")
    asyncio.run(main())

