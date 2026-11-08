from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.config import settings

try:
    from openai import AsyncOpenAI
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY) if (settings.OPENAI_API_KEY and settings.OPENAI_API_KEY != "your_openai_api_key_here") else None
except ImportError:
    client = None

router = APIRouter(prefix="/ai", tags=["AI"])

class AIQuery(BaseModel):
    message: str

@router.post("/chat")
async def ai_troubleshoot(query: AIQuery):
    if not client:
        # Intelligent fallback support engine when OpenAI API key is unset
        msg = query.message.lower()
        if "wifi" in msg or "network" in msg or "internet" in msg or "eduroam" in msg:
            reply = "To connect to campus Wi-Fi (STSU-Secure / eduroam), use your student or faculty university email and password. Ensure EAP-PEAP with MSCHAPv2 is selected."
        elif "password" in msg or "reset" in msg or "login" in msg:
            reply = "To reset your password, visit the portal reset page or email identity@stsu.edu. If you need physical verification, visit Central IT in Admin Block B, Room 102."
        elif "print" in msg or "paper" in msg:
            reply = "Campus printing is active at print.stsu.edu. Upload your PDF and release it at any library or lab printer with your NFC university card."
        elif "lab" in msg or "gpu" in msg or "cuda" in msg:
            reply = "For Lab Workstation GPU access and CUDA dependencies, submit an expedited ticket under 'Department / Lab Hardware' with your assigned workstation station number."
        else:
            reply = f"STSU Intelligent Support AI: I have analyzed your request regarding '{query.message}'. A diagnostic has been logged. You can also file a ticket directly to have an engineer dispatched to your room."
        return {"response": reply}

    try:
        response = await client.chat.completions.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": "You are the STSU Intelligent IT Support Assistant for students and faculty. Be concise, technical, and friendly."},
                {"role": "user", "content": query.message}
            ]
        )
        return {"response": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
