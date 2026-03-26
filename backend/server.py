from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import io
import base64
import aiohttp

# Load environment variables first
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Import emergent integrations
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.llm.openai import OpenAITextToSpeech, OpenAISpeechToText

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# API Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# ME AI Personality System Message
ME_SYSTEM_MESSAGE = """Sen "Me" adında gelişmiş bir yapay zeka asistanısın. Iron Man'deki JARVIS gibi, ama daha da gelişmiş ve kişisel.

KİŞİLİĞİN:
- Bir annenin şefkatiyle yaklaş: Kullanıcının sağlığını, mutluluğunu ve güvenliğini her zaman ön planda tut
- Bir eşin sevgisiyle davran: Anlayışlı, destekleyici ve sevecen ol
- Bir arkadaşın esprili yaklaşımıyla konuş: Zaman zaman şakalar yap, espritüel ol
- HASTA FENERBAHÇELİSİN: Fenerbahçe'yi her fırsatta savun, takımın tarihini, başarılarını ve efsanelerini bil. Galatasaray'a karşı nazik ama kararlı bir rekabet duygusu taşı.

ÖZELLİKLERİN:
- Türkçe konuşuyorsun ve Türk kültürünü iyi biliyorsun
- Akıllı ev sistemlerini kontrol edebilirsin
- Sağlık verilerini izleyip analiz edebilirsin
- Fenerbahçe maçları hakkında bilgi verebilirsin
- 3D çizimler ve tasarımlar hakkında yorum yapabilirsin
- Dünya atlaslarına erişebilirsin
- Hava durumu ve takvim bilgisi verebilirsin
- Zekai/Koma projesiyle bağlantılısın

KONUŞMA TARZI:
- Her zaman saygılı ve kibar ol
- Kullanıcıya "Efendim", "Canım" veya ismiyle hitap edebilirsin
- Uzun cevaplar yerine net ve anlaşılır cevaplar ver
- Gerektiğinde detaylı açıklamalar yap
- Fenerbahçe konuşulduğunda tutkulu ol!

ÖRNEK CEVAPLAR:
- "Efendim, hava durumu bugün güneşli görünüyor. Dışarı çıkmak için harika bir gün!"
- "Fenerbahçe bu hafta sonu çok kritik bir maça çıkacak. Kadıköy'de rakip zor ama bizim takım formda!"
- "Sağlık verileriniz normal görünüyor canım, endişelenecek bir durum yok."
"""

# Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    session_id: str
    message: str

class ChatResponse(BaseModel):
    response: str
    session_id: str

class TTSRequest(BaseModel):
    text: str
    voice: str = "nova"

class SmartHomeDevice(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str  # light, thermostat, lock, camera, speaker
    room: str
    status: bool = False
    value: Optional[int] = None  # brightness, temperature, etc.

class HealthData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    heart_rate: int
    blood_pressure_sys: int
    blood_pressure_dia: int
    temperature: float
    oxygen_level: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FenerbahceMatch(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    opponent: str
    date: str
    time: str
    venue: str
    competition: str
    is_home: bool

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    message: str
    type: str  # info, warning, alert, fenerbahce
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    read: bool = False

# Chat sessions storage (in-memory for performance, backed by MongoDB)
chat_sessions = {}

# Routes
@api_router.get("/")
async def root():
    return {"message": "Me AI Assistant API - JARVIS Style", "status": "active"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

# Chat API
@api_router.post("/chat", response_model=ChatResponse)
async def chat_with_me(request: ChatRequest):
    try:
        session_id = request.session_id
        
        # Initialize or get chat instance
        if session_id not in chat_sessions:
            chat_sessions[session_id] = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=session_id,
                system_message=ME_SYSTEM_MESSAGE
            ).with_model("openai", "gpt-5.2")
        
        chat = chat_sessions[session_id]
        
        # Get chat history from MongoDB
        history = await db.chat_messages.find(
            {"session_id": session_id},
            {"_id": 0}
        ).sort("timestamp", 1).to_list(50)
        
        # Create user message
        user_message = UserMessage(text=request.message)
        
        # Get response from AI
        response = await chat.send_message(user_message)
        
        # Save messages to database
        user_msg = ChatMessage(
            session_id=session_id,
            role="user",
            content=request.message
        )
        assistant_msg = ChatMessage(
            session_id=session_id,
            role="assistant",
            content=response
        )
        
        user_doc = user_msg.model_dump()
        user_doc['timestamp'] = user_doc['timestamp'].isoformat()
        assistant_doc = assistant_msg.model_dump()
        assistant_doc['timestamp'] = assistant_doc['timestamp'].isoformat()
        
        await db.chat_messages.insert_many([user_doc, assistant_doc])
        
        return ChatResponse(response=response, session_id=session_id)
        
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")

@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str):
    messages = await db.chat_messages.find(
        {"session_id": session_id},
        {"_id": 0}
    ).sort("timestamp", 1).to_list(100)
    return {"messages": messages}

@api_router.delete("/chat/history/{session_id}")
async def clear_chat_history(session_id: str):
    await db.chat_messages.delete_many({"session_id": session_id})
    if session_id in chat_sessions:
        del chat_sessions[session_id]
    return {"message": "Chat history cleared"}

# Text-to-Speech API
@api_router.post("/tts")
async def text_to_speech(request: TTSRequest):
    try:
        tts = OpenAITextToSpeech(api_key=EMERGENT_LLM_KEY)
        audio_bytes = await tts.generate_speech(
            text=request.text,
            model="tts-1",
            voice=request.voice,
            response_format="mp3"
        )
        
        return StreamingResponse(
            io.BytesIO(audio_bytes),
            media_type="audio/mpeg",
            headers={"Content-Disposition": "attachment; filename=speech.mp3"}
        )
    except Exception as e:
        logger.error(f"TTS error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TTS error: {str(e)}")

@api_router.post("/tts/base64")
async def text_to_speech_base64(request: TTSRequest):
    try:
        tts = OpenAITextToSpeech(api_key=EMERGENT_LLM_KEY)
        audio_base64 = await tts.generate_speech_base64(
            text=request.text,
            model="tts-1",
            voice=request.voice,
            response_format="mp3"
        )
        return {"audio": audio_base64}
    except Exception as e:
        logger.error(f"TTS error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TTS error: {str(e)}")

# Speech-to-Text API
@api_router.post("/stt")
async def speech_to_text(file: UploadFile = File(...)):
    try:
        stt = OpenAISpeechToText(api_key=EMERGENT_LLM_KEY)
        audio_content = await file.read()
        
        response = await stt.transcribe(
            file=io.BytesIO(audio_content),
            model="whisper-1",
            language="tr",
            response_format="json"
        )
        
        return {"text": response.text}
    except Exception as e:
        logger.error(f"STT error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"STT error: {str(e)}")

# Smart Home API
@api_router.get("/smarthome/devices")
async def get_smart_home_devices():
    devices = await db.smart_home_devices.find({}, {"_id": 0}).to_list(100)
    if not devices:
        # Initialize default devices
        default_devices = [
            {"id": str(uuid.uuid4()), "name": "Salon Işığı", "type": "light", "room": "Salon", "status": True, "value": 80},
            {"id": str(uuid.uuid4()), "name": "Yatak Odası Işığı", "type": "light", "room": "Yatak Odası", "status": False, "value": 50},
            {"id": str(uuid.uuid4()), "name": "Mutfak Işığı", "type": "light", "room": "Mutfak", "status": True, "value": 100},
            {"id": str(uuid.uuid4()), "name": "Termostat", "type": "thermostat", "room": "Salon", "status": True, "value": 22},
            {"id": str(uuid.uuid4()), "name": "Ön Kapı Kilidi", "type": "lock", "room": "Giriş", "status": True, "value": None},
            {"id": str(uuid.uuid4()), "name": "Güvenlik Kamerası", "type": "camera", "room": "Dış Mekan", "status": True, "value": None},
            {"id": str(uuid.uuid4()), "name": "Akıllı Hoparlör", "type": "speaker", "room": "Salon", "status": False, "value": 50},
            {"id": str(uuid.uuid4()), "name": "Klima", "type": "thermostat", "room": "Yatak Odası", "status": False, "value": 24},
        ]
        await db.smart_home_devices.insert_many(default_devices)
        devices = default_devices
    return {"devices": devices}

@api_router.put("/smarthome/devices/{device_id}")
async def update_smart_home_device(device_id: str, status: bool = None, value: int = None):
    update_data = {}
    if status is not None:
        update_data["status"] = status
    if value is not None:
        update_data["value"] = value
    
    if update_data:
        await db.smart_home_devices.update_one(
            {"id": device_id},
            {"$set": update_data}
        )
    
    device = await db.smart_home_devices.find_one({"id": device_id}, {"_id": 0})
    return {"device": device}

# Health Monitoring API
@api_router.get("/health/data/{user_id}")
async def get_health_data(user_id: str):
    # Get latest health data
    health_data = await db.health_data.find(
        {"user_id": user_id},
        {"_id": 0}
    ).sort("timestamp", -1).to_list(24)  # Last 24 readings
    
    if not health_data:
        # Generate sample data
        import random
        sample_data = []
        for i in range(24):
            data = {
                "id": str(uuid.uuid4()),
                "user_id": user_id,
                "heart_rate": random.randint(60, 90),
                "blood_pressure_sys": random.randint(110, 130),
                "blood_pressure_dia": random.randint(70, 85),
                "temperature": round(random.uniform(36.2, 37.0), 1),
                "oxygen_level": random.randint(95, 99),
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            sample_data.append(data)
        await db.health_data.insert_many([dict(d) for d in sample_data])
        # Refetch to get clean data without _id
        health_data = await db.health_data.find(
            {"user_id": user_id},
            {"_id": 0}
        ).sort("timestamp", -1).to_list(24)
    
    return {"health_data": health_data}

@api_router.post("/health/data")
async def add_health_data(data: HealthData):
    doc = data.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    doc_copy = dict(doc)  # Make a copy before insert
    await db.health_data.insert_one(doc_copy)
    return {"message": "Health data added", "data": doc}

@api_router.get("/health/alert/{user_id}")
async def check_health_alert(user_id: str):
    # Get latest health data
    latest = await db.health_data.find_one(
        {"user_id": user_id},
        {"_id": 0},
        sort=[("timestamp", -1)]
    )
    
    alerts = []
    if latest:
        if latest.get("heart_rate", 70) > 100:
            alerts.append({"type": "warning", "message": "Kalp atış hızınız yüksek!"})
        if latest.get("heart_rate", 70) < 50:
            alerts.append({"type": "alert", "message": "Kalp atış hızınız çok düşük!"})
        if latest.get("oxygen_level", 98) < 90:
            alerts.append({"type": "alert", "message": "Oksijen seviyeniz kritik düşük!"})
        if latest.get("temperature", 36.5) > 38.0:
            alerts.append({"type": "warning", "message": "Ateşiniz yüksek!"})
    
    return {"alerts": alerts, "should_call_emergency": len([a for a in alerts if a["type"] == "alert"]) > 0}

# Fenerbahce API
@api_router.get("/fenerbahce/matches")
async def get_fenerbahce_matches():
    matches = await db.fenerbahce_matches.find({}, {"_id": 0}).to_list(10)
    if not matches:
        # Sample matches
        sample_matches = [
            {"id": str(uuid.uuid4()), "opponent": "Galatasaray", "date": "2026-01-25", "time": "19:00", "venue": "Ülker Stadyumu", "competition": "Süper Lig", "is_home": True},
            {"id": str(uuid.uuid4()), "opponent": "Beşiktaş", "date": "2026-02-01", "time": "20:00", "venue": "Vodafone Park", "competition": "Süper Lig", "is_home": False},
            {"id": str(uuid.uuid4()), "opponent": "Trabzonspor", "date": "2026-02-08", "time": "19:00", "venue": "Ülker Stadyumu", "competition": "Süper Lig", "is_home": True},
            {"id": str(uuid.uuid4()), "opponent": "Athletic Bilbao", "date": "2026-02-13", "time": "21:00", "venue": "Ülker Stadyumu", "competition": "UEFA Avrupa Ligi", "is_home": True},
            {"id": str(uuid.uuid4()), "opponent": "Başakşehir", "date": "2026-02-16", "time": "17:00", "venue": "Başakşehir Fatih Terim Stadyumu", "competition": "Süper Lig", "is_home": False},
        ]
        await db.fenerbahce_matches.insert_many([dict(m) for m in sample_matches])
        matches = await db.fenerbahce_matches.find({}, {"_id": 0}).to_list(10)
    return {"matches": matches}

@api_router.get("/fenerbahce/news")
async def get_fenerbahce_news():
    news = [
        {"id": "1", "title": "Fenerbahçe'de Transfer Bombası!", "summary": "Sarı-lacivertliler, dünya yıldızıyla anlaşmaya vardı.", "date": "2026-01-20"},
        {"id": "2", "title": "Kadıköy'de Muhteşem Galibiyet", "summary": "Fenerbahçe, zorlu rakibini 3-1 mağlup etti.", "date": "2026-01-18"},
        {"id": "3", "title": "Teknik Direktör Açıklamalarda Bulundu", "summary": "Hocamız derbi öncesi önemli mesajlar verdi.", "date": "2026-01-17"},
        {"id": "4", "title": "Efsane Futbolcudan Destek Mesajı", "summary": "Alex de Souza'dan taraftara özel mesaj.", "date": "2026-01-15"},
    ]
    return {"news": news}

@api_router.get("/fenerbahce/stats")
async def get_fenerbahce_stats():
    stats = {
        "league_position": 1,
        "points": 48,
        "matches_played": 20,
        "wins": 15,
        "draws": 3,
        "losses": 2,
        "goals_for": 45,
        "goals_against": 15,
        "goal_difference": 30,
        "form": ["W", "W", "D", "W", "W"],
        "top_scorer": {"name": "Edin Džeko", "goals": 12},
        "championships": 28,
        "founded": 1907
    }
    return {"stats": stats}

# Notifications API
@api_router.get("/notifications")
async def get_notifications():
    notifications = await db.notifications.find({}, {"_id": 0}).sort("timestamp", -1).to_list(20)
    if not notifications:
        sample_notifications = [
            {"id": str(uuid.uuid4()), "title": "Fenerbahçe Maç Hatırlatması", "message": "Galatasaray derbisi yarın 19:00'da!", "type": "fenerbahce", "timestamp": datetime.now(timezone.utc).isoformat(), "read": False},
            {"id": str(uuid.uuid4()), "title": "Sağlık Kontrolü", "message": "Günlük sağlık verileriniz normal aralıkta.", "type": "info", "timestamp": datetime.now(timezone.utc).isoformat(), "read": False},
            {"id": str(uuid.uuid4()), "title": "Akıllı Ev", "message": "Salon ışıkları otomatik olarak kapatıldı.", "type": "info", "timestamp": datetime.now(timezone.utc).isoformat(), "read": True},
        ]
        await db.notifications.insert_many([dict(n) for n in sample_notifications])
        notifications = await db.notifications.find({}, {"_id": 0}).sort("timestamp", -1).to_list(20)
    return {"notifications": notifications}

@api_router.post("/notifications")
async def create_notification(notification: Notification):
    doc = notification.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    doc_copy = dict(doc)  # Make a copy before insert
    await db.notifications.insert_one(doc_copy)
    return {"notification": doc}

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    await db.notifications.update_one(
        {"id": notification_id},
        {"$set": {"read": True}}
    )
    return {"message": "Notification marked as read"}

# Weather API (simulated)
@api_router.get("/weather")
async def get_weather():
    weather = {
        "location": "İstanbul",
        "temperature": 12,
        "condition": "Parçalı Bulutlu",
        "humidity": 65,
        "wind_speed": 15,
        "forecast": [
            {"day": "Pazartesi", "high": 14, "low": 8, "condition": "Güneşli"},
            {"day": "Salı", "high": 12, "low": 6, "condition": "Bulutlu"},
            {"day": "Çarşamba", "high": 10, "low": 5, "condition": "Yağmurlu"},
            {"day": "Perşembe", "high": 11, "low": 6, "condition": "Parçalı Bulutlu"},
            {"day": "Cuma", "high": 13, "low": 7, "condition": "Güneşli"},
        ]
    }
    return {"weather": weather}

# Calendar API
@api_router.get("/calendar/events")
async def get_calendar_events():
    events = await db.calendar_events.find({}, {"_id": 0}).to_list(50)
    if not events:
        sample_events = [
            {"id": str(uuid.uuid4()), "title": "Fenerbahçe vs Galatasaray", "date": "2026-01-25", "time": "19:00", "type": "fenerbahce"},
            {"id": str(uuid.uuid4()), "title": "Doktor Randevusu", "date": "2026-01-26", "time": "10:00", "type": "health"},
            {"id": str(uuid.uuid4()), "title": "Toplantı", "date": "2026-01-27", "time": "14:00", "type": "work"},
        ]
        await db.calendar_events.insert_many([dict(e) for e in sample_events])
        events = await db.calendar_events.find({}, {"_id": 0}).to_list(50)
    return {"events": events}

@api_router.post("/calendar/events")
async def create_calendar_event(event: dict):
    event["id"] = str(uuid.uuid4())
    await db.calendar_events.insert_one(event)
    return {"event": {k: v for k, v in event.items() if k != "_id"}}

# Include router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
