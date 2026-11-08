from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

class Role(str, Enum):
    STUDENT = "STUDENT"
    FACULTY = "FACULTY"
    ADMIN = "ADMIN"

class TicketStatus(str, Enum):
    OPEN = "OPEN"
    ASSIGNED = "ASSIGNED"
    IN_PROGRESS = "IN PROGRESS"
    WAITING_FOR_USER = "WAITING FOR USER"
    ESCALATED = "ESCALATED"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"

class Priority(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class AssetStatus(str, Enum):
    ACTIVE = "ACTIVE"
    MAINTENANCE = "MAINTENANCE"
    RETIRED = "RETIRED"

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: Role
    student_id: Optional[str] = None
    course: Optional[str] = None
    year_semester: Optional[str] = None
    faculty_id: Optional[str] = None
    designation: Optional[str] = None
    department: str
    phone_number: str

class OTPVerify(BaseModel):
    email: EmailStr
    otp_code: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TicketCreate(BaseModel):
    title: str
    description: str
    category: str
    priority: Priority

class TicketUpdateStatus(BaseModel):
    status: TicketStatus
    resolution_notes: Optional[str] = None

class TicketAssign(BaseModel):
    faculty_id: str

class AssetCreate(BaseModel):
    asset_tag: str
    asset_type: str
    specifications: str
    department_allocated: str
    status: AssetStatus = AssetStatus.ACTIVE

class AdminMetricsResponse(BaseModel):
    total_users: int
    open_tickets: int
    critical_tickets: int
    avg_resolution: float
    resolved_tickets: int