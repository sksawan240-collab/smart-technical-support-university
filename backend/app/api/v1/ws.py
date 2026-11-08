from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.notifications.websocket_manager import manager
from app.config import settings
import json
import logging

try:
    import jwt
    from jwt.exceptions import PyJWTError as JWTError
except ImportError:
    from jose import jwt, JWTError

logger = logging.getLogger(__name__)

router = APIRouter(tags=["WebSockets"])

@router.websocket("/ws")
@router.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: str = None,
    token: str = Query(None)
):
    resolved_user_id = user_id
    if token and not resolved_user_id:
        try:
            payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
            resolved_user_id = payload.get("id") or payload.get("sub")
        except Exception:
            pass

    resolved_user_id = resolved_user_id or "guest"
    await manager.connect(websocket, resolved_user_id)
    try:
        # Send initial confirmation handshake
        await websocket.send_text(json.dumps({
            "type": "CONNECTION_ESTABLISHED",
            "message": "Connected to STSU Real-Time WebSocket Channel",
            "user_id": resolved_user_id
        }))
        
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                if msg.get("type") == "PING":
                    await websocket.send_text(json.dumps({"type": "PONG"}))
            except Exception:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, resolved_user_id)
    except Exception as e:
        logger.error(f"WebSocket error for {resolved_user_id}: {e}")
        manager.disconnect(websocket, resolved_user_id)
