from fastapi import APIRouter, HTTPException
from app.models.schemas import UserCreate, Token
from app.database.connection import get_database
from app.authentication.jwt_handler import get_password_hash, verify_password, create_access_token
from app.services.ticket_logic import create_welcome_ticket
from datetime import datetime

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register")
async def register_user(user: UserCreate):
    db = get_database()
    if user.role == "ADMIN":
        raise HTTPException(status_code=403, detail="Admin registration not permitted via public portal.")
    if await db.users.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    user_dict = user.dict(exclude={"password"})
    user_dict["password"] = get_password_hash(user.password)
    user_dict["is_verified"] = True  # Directly verified! OTP removed
    user_dict["created_at"] = datetime.utcnow()
    
    result = await db.users.insert_one(user_dict)
    user_id = str(result.inserted_id)
    
    # Automatically generate first onboarding ticket
    try:
        await create_welcome_ticket(user_id, user.email, user.full_name)
    except Exception:
        pass
    
    # Generate access token so user can be immediately authenticated
    token = create_access_token({
        "sub": user.email,
        "role": user.role,
        "id": user_id
    })
    
    return {
        "message": "Account created successfully! Welcome to STSU.",
        "access_token": token,
        "token_type": "bearer",
        "role": user.role
    }

@router.post("/login", response_model=Token)
async def login(user_credentials: dict):
    db = get_database()
    email = user_credentials.get("email")
    password = user_credentials.get("password")
    
    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password are required")
        
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    token = create_access_token({
        "sub": user["email"],
        "role": user["role"],
        "id": str(user["_id"])
    })
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user["role"]
    }

@router.post("/verify-otp")
async def verify_otp(payload: dict = None):
    # Maintained for legacy compatibility; OTP is no longer required
    return {"message": "Account is already verified and active"}
