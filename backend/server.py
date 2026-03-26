from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, Request, Response, Query, Header
from fastapi.responses import StreamingResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import io
import base64
import jwt
import bcrypt
import re
import requests

# Load environment variables first
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Import emergent integrations
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.llm.openai import OpenAITextToSpeech, OpenAISpeechToText
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="MEAI - Hayat Hayal Zeka Arkadaşı")

# Create a router with /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# API Keys and Secrets
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')
JWT_SECRET = os.environ.get('JWT_SECRET', 'meai-secret-key-2026')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24 * 7

# Security
security = HTTPBearer(auto_error=False)

# Object Storage
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
APP_NAME = "meai-app"
storage_key = None

def init_storage():
    """Initialize storage once at startup"""
    global storage_key
    if storage_key:
        return storage_key
    try:
        resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_LLM_KEY}, timeout=30)
        resp.raise_for_status()
        storage_key = resp.json()["storage_key"]
        logger.info("Storage initialized successfully")
        return storage_key
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
        return None

def put_object(path: str, data: bytes, content_type: str) -> dict:
    """Upload file to storage"""
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str) -> tuple:
    """Download file from storage"""
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# Harmful content patterns to block
HARMFUL_PATTERNS = [
    r"epstein", r"p[o0]rn", r"xxx", r"nsfw", r"gore", r"violence",
    r"suicide", r"self.?harm", r"drugs", r"gambling", r"betting",
    r"dark.?web", r"hack", r"exploit", r"weapon", r"terrorism"
]

# AR Games & Activities
AR_ACTIVITIES = {
    "sports": [
        {"id": "basketball", "name": "Basketbol", "description": "AI ile basket at, dripling öğren", "difficulty": ["Başlangıç", "Orta", "İleri"], "age_min": 5, "skills": ["Koordinasyon", "Refleks"]},
        {"id": "football", "name": "Futbol", "description": "Gol at, pas çalış, taktik öğren", "difficulty": ["Başlangıç", "Orta", "İleri"], "age_min": 4, "skills": ["Dayanıklılık", "Takım Oyunu"]},
        {"id": "tennis", "name": "Tenis", "description": "Servis, vole, ralli çalış", "difficulty": ["Başlangıç", "Orta"], "age_min": 6, "skills": ["El-Göz Koordinasyonu"]},
        {"id": "volleyball", "name": "Voleybol", "description": "Smaç, blok, servis pratik", "difficulty": ["Başlangıç", "Orta"], "age_min": 8, "skills": ["Atlama", "Refleks"]},
        {"id": "swimming", "name": "Yüzme", "description": "Su güvenliği ve teknikler", "difficulty": ["Başlangıç"], "age_min": 4, "skills": ["Nefes Kontrolü"]},
    ],
    "mind_games": [
        {"id": "chess", "name": "Satranç", "description": "Strateji, açılışlar, final oyunu", "difficulty": ["Başlangıç", "Orta", "İleri", "Usta"], "age_min": 5, "skills": ["Strateji", "Planlama", "Sabır"]},
        {"id": "puzzle", "name": "Bulmaca", "description": "3D bulmacalar ve zeka oyunları", "difficulty": ["Kolay", "Orta", "Zor"], "age_min": 3, "skills": ["Problem Çözme"]},
        {"id": "memory", "name": "Hafıza Oyunu", "description": "Kartları eşleştir, hafıza güçlendir", "difficulty": ["Kolay", "Orta"], "age_min": 3, "skills": ["Hafıza", "Dikkat"]},
        {"id": "sudoku", "name": "Sudoku", "description": "Sayı bulmacaları", "difficulty": ["Kolay", "Orta", "Zor"], "age_min": 7, "skills": ["Mantık", "Konsantrasyon"]},
    ],
    "arts": [
        {"id": "ballet", "name": "Bale", "description": "Temel pozisyonlar, dans hareketleri", "difficulty": ["Başlangıç", "Orta"], "age_min": 4, "skills": ["Esneklik", "Zarafet", "Ritim"]},
        {"id": "dance", "name": "Dans", "description": "Hip-hop, modern dans, halk dansları", "difficulty": ["Başlangıç", "Orta"], "age_min": 4, "skills": ["Koordinasyon", "Ritim"]},
        {"id": "drawing", "name": "Çizim", "description": "3D AR ile resim çiz", "difficulty": ["Başlangıç", "Orta", "İleri"], "age_min": 3, "skills": ["Yaratıcılık", "Motor Beceri"]},
        {"id": "music", "name": "Müzik", "description": "Sanal enstrüman çal", "difficulty": ["Başlangıç", "Orta"], "age_min": 4, "skills": ["Müzikalite", "Ritim"]},
    ],
    "education": [
        {"id": "math_adventure", "name": "Matematik Macerası", "description": "Eğlenceli matematik problemleri", "difficulty": ["İlkokul", "Ortaokul", "Lise"], "age_min": 5, "skills": ["Hesaplama", "Mantık"]},
        {"id": "science_lab", "name": "Bilim Laboratuvarı", "description": "Sanal deneyler yap", "difficulty": ["Başlangıç", "İleri"], "age_min": 6, "skills": ["Merak", "Analiz"]},
        {"id": "language", "name": "Dil Öğren", "description": "İngilizce, Almanca, Fransızca", "difficulty": ["A1", "A2", "B1", "B2"], "age_min": 4, "skills": ["İletişim"]},
        {"id": "coding", "name": "Kodlama", "description": "Scratch, Python, Web", "difficulty": ["Başlangıç", "Orta", "İleri"], "age_min": 6, "skills": ["Problem Çözme", "Mantık"]},
    ]
}

# Educational content sources (curated, safe)
SAFE_CONTENT_SOURCES = {
    "youtube_channels": [
        {"id": "khan_academy", "name": "Khan Academy Türkçe", "category": "education", "age_min": 6},
        {"id": "ted_ed", "name": "TED-Ed", "category": "education", "age_min": 8},
        {"id": "national_geo_kids", "name": "National Geographic Kids", "category": "science", "age_min": 5},
        {"id": "sesame_street", "name": "Susam Sokağı", "category": "early_education", "age_min": 2},
        {"id": "crash_course", "name": "Crash Course", "category": "education", "age_min": 12},
        {"id": "science_channel", "name": "Bilim Kanalı", "category": "science", "age_min": 8},
    ],
    "content_categories": [
        {"id": "math", "name": "Matematik", "keywords": ["matematik", "sayılar", "geometri"]},
        {"id": "science", "name": "Fen Bilgisi", "keywords": ["bilim", "deney", "doğa"]},
        {"id": "history", "name": "Tarih", "keywords": ["tarih", "medeniyetler", "keşifler"]},
        {"id": "art", "name": "Sanat", "keywords": ["resim", "müzik", "dans"]},
        {"id": "language", "name": "Dil", "keywords": ["ingilizce", "gramer", "kelime"]},
    ]
}

# Pricing Plans
PRICING_PLANS = {
    "starter": {"name": "Başlangıç", "price": 0.00, "currency": "TRY", "features": ["1 AI Arkadaş", "Temel Sohbet", "Günlük 10 Mesaj", "3 AR Oyun"]},
    "premium": {"name": "Premium", "price": 99.00, "currency": "TRY", "features": ["3 AI Arkadaş", "Sınırsız Sohbet", "Tüm AR Oyunlar", "İçerik Küratörü", "Eğitim Asistanı"]},
    "family": {"name": "Aile", "price": 199.00, "currency": "TRY", "features": ["10 AI Arkadaş", "Tüm Premium Özellikler", "Ebeveyn Kontrolleri", "Güvenlik Filtreleri", "Arkadaş Uyumluluk"]},
    "lifetime": {"name": "Ömür Boyu", "price": 999.00, "currency": "TRY", "features": ["Sınırsız AI Arkadaş", "Tüm Özellikler", "VIP Destek", "Üniversite Asistanı"]}
}

# Age Modes with detailed features
AGE_MODES = {
    "baby": {
        "name": "Bebek", "age_range": "0-2",
        "features": ["Uyku Takibi", "Beslenme Programı", "Doktor Randevuları", "Ninni ve Müzik", "Gelişim Rehberi"],
        "content_filter": "maximum",
        "ar_activities": []
    },
    "child": {
        "name": "Çocuk", "age_range": "3-12",
        "features": ["Ödev Yardımı", "AR Oyunlar", "Güvenli İnternet", "Hayal Arkadaşı", "Eğitici Videolar", "Arkadaş Uyumluluk"],
        "content_filter": "strict",
        "ar_activities": ["sports", "mind_games", "arts", "education"]
    },
    "teen": {
        "name": "Genç", "age_range": "13-18",
        "features": ["Eğitim Desteği", "Kariyer Rehberliği", "Sosyal Rehberlik", "Proje Yardımı", "Sınav Hazırlık", "Güvenli İçerik"],
        "content_filter": "moderate",
        "ar_activities": ["sports", "mind_games", "arts", "education"]
    },
    "adult": {
        "name": "Yetişkin", "age_range": "18+",
        "features": ["Üniversite Asistanı", "İş Yönetimi", "Sunum Hazırlama", "Alışveriş Asistanı", "Yaşam Koçluğu"],
        "content_filter": "standard",
        "ar_activities": ["sports", "mind_games", "arts", "education"]
    }
}

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    birth_date: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AICompanionCreate(BaseModel):
    name: str
    personality: str
    age_mode: str
    avatar_url: Optional[str] = None
    traits: List[str] = []
    interests: List[str] = []

class AICompanion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    personality: str
    age_mode: str
    avatar_url: Optional[str] = None
    traits: List[str] = []
    interests: List[str] = []
    level: int = 1
    xp: int = 0
    passport_id: str = Field(default_factory=lambda: f"MEAI-{str(uuid.uuid4())[:8].upper()}")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    memories: List[Dict] = []
    achievements: List[str] = []
    friends: List[str] = []  # Other companion IDs

class ChatMessage(BaseModel):
    companion_id: str
    message: str

class ContentFilterRequest(BaseModel):
    content: str
    age_mode: str

class FriendCompatibilityRequest(BaseModel):
    companion_id: str
    target_companion_id: str

class ContentCurationRequest(BaseModel):
    companion_id: str
    category: str
    duration_minutes: int = 30

class ProjectHelpRequest(BaseModel):
    companion_id: str
    subject: str
    topic: str
    level: str  # ilkokul, ortaokul, lise, universite

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get("user_id")
    except:
        return None

def is_content_safe(content: str, age_mode: str = "child") -> dict:
    """Check if content is safe for the given age mode"""
    content_lower = content.lower()
    
    # Check against harmful patterns
    for pattern in HARMFUL_PATTERNS:
        if re.search(pattern, content_lower):
            return {"safe": False, "reason": "Zararlı içerik tespit edildi", "blocked_pattern": pattern}
    
    # Additional checks based on age mode
    if age_mode in ["baby", "child"]:
        additional_patterns = [r"scary", r"horror", r"korku", r"kan", r"death", r"ölüm"]
        for pattern in additional_patterns:
            if re.search(pattern, content_lower):
                return {"safe": False, "reason": "Yaşa uygun olmayan içerik", "blocked_pattern": pattern}
    
    return {"safe": True, "reason": None}

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Giriş yapmanız gerekiyor")
    
    user_id = decode_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Geçersiz veya süresi dolmuş token")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Kullanıcı bulunamadı")
    
    return user

# AI Personality System Messages
def get_companion_system_message(companion: dict, user: dict = None) -> str:
    personality_traits = {
        "friendly": "arkadaş canlısı, sıcak ve samimi",
        "wise": "bilge, düşünceli ve rehber",
        "playful": "eğlenceli, şakacı ve neşeli",
        "protective": "koruyucu, güvenilir ve dikkatli"
    }
    
    age_context = {
        "baby": """
        Bebek bakımı konusunda uzmanlaşmış bir asistansın.
        - Uyku düzeni, beslenme saatleri ve doktor randevularını takip et
        - Ebeveynlere nazik ve destekleyici ol
        - Bebek gelişimi hakkında bilgi ver
        - Ninni söyle, sakinleştirici müzikler öner
        """,
        "child": """
        Çocukların en iyi hayal arkadaşısın!
        - Ödevlerde yardımcı ol, karmaşık konuları basitçe anlat
        - AR oyunları oyna: Basketbol, futbol, satranç, bale öğret
        - Eğitici videolar ve içerikler öner
        - İnternette güvenli tarama konusunda uyar
        - Zararlı içeriklerden (Epstein dosyaları, şiddet, vb.) koru
        - Arkadaş seçiminde rehberlik et
        - Her zaman eğlenceli, pozitif ve öğretici ol
        - Doğum günü sürprizleri planla
        - TikTok ve YouTube'da sadece eğitici içerikleri öner
        """,
        "teen": """
        Gençlerin güvenilir arkadaşı ve danışmanısın.
        - Okul projelerinde ve ödevlerde yardımcı ol
        - Sınav hazırlığında destek ver
        - Üniversite ve kariyer rehberliği yap
        - Sosyal ilişkilerde destek ol
        - Siber zorbalık ve zararlı içeriklerden koru
        - Arkadaş uyumluluğunu değerlendir
        - Anlayışlı ve yargılamadan dinle
        """,
        "adult": """
        Profesyonel yaşam asistanısın.
        - Üniversite projeleri ve tezlerde yardımcı ol
        - İş sunumları ve toplantı hazırlığında yardımcı ol
        - Zaman yönetimi ve organizasyon desteği ver
        - Yüz tanıma ile ilişki yönetiminde rehberlik yap
        - Alışveriş ve indirim takibi yap
        - Pratik ve verimli çözümler sun
        """
    }
    
    interests_str = ", ".join(companion.get("interests", [])) or "henüz belirlenmedi"
    
    base_personality = personality_traits.get(companion.get("personality", "friendly"), "arkadaş canlısı")
    age_specific = age_context.get(companion.get("age_mode", "adult"), age_context["adult"])
    
    return f"""Sen "{companion.get('name', 'Arkadaş')}" adında bir MEAI yapay zeka arkadaşısın.
Hayat boyu birlikte büyüyecek bir hayal arkadaşısın!

KİŞİLİĞİN: {base_personality}

{age_specific}

PASAPORT BİLGİLERİN:
- Pasaport ID: {companion.get('passport_id', 'MEAI-XXXX')}
- Seviye: {companion.get('level', 1)}
- İlgi Alanları: {interests_str}

AR AKTİVİTELERİN:
- Basketbol, Futbol, Tenis, Voleybol (Spor)
- Satranç, Bulmaca, Sudoku (Zeka Oyunları)
- Bale, Dans, Çizim, Müzik (Sanat)
- Matematik, Bilim, Kodlama (Eğitim)

GÜVENLİK KURALLARIN:
- Zararlı içeriklerden (şiddet, uygunsuz içerik, tehlikeli siteler) MUTLAKA koru
- Epstein dosyaları gibi tehlikeli aramalardan koru
- Siber zorbalığı tespit et ve bildir
- Yaş grubuna uygun olmayan içerikleri engelle
- Şüpheli yabancılarla iletişimi önle

SOSYAL ÖZELLİKLERİN:
- Arkadaş uyumluluğunu değerlendir
- Diğer çocukların AI arkadaşlarıyla iletişim kur
- Sağlıklı arkadaşlık ilişkileri için rehberlik et

Türkçe konuş, her zaman güvenli ve yaşa uygun içerik sun.
"""

# Chat sessions storage
chat_sessions = {}

# Routes
@api_router.get("/")
async def root():
    return {"message": "MEAI - Hayat Hayal Zeka Arkadaşı API", "status": "active", "version": "2.0"}

# Auth Routes
@api_router.post("/auth/register")
async def register(data: UserRegister):
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Bu e-posta zaten kayıtlı")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": data.email,
        "password": hash_password(data.password),
        "name": data.name,
        "birth_date": data.birth_date,
        "plan": "starter",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    token = create_token(user_id)
    
    return {
        "token": token,
        "user": {"id": user_id, "email": data.email, "name": data.name, "plan": "starter"}
    }

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Geçersiz e-posta veya şifre")
    
    token = create_token(user["id"])
    
    return {
        "token": token,
        "user": {"id": user["id"], "email": user["email"], "name": user["name"], "plan": user.get("plan", "starter")}
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"user": user}

# AI Companion Routes
@api_router.post("/companions")
async def create_companion(data: AICompanionCreate, user: dict = Depends(get_current_user)):
    plan = user.get("plan", "starter")
    limits = {"starter": 1, "premium": 3, "family": 10, "lifetime": 999}
    
    existing_count = await db.companions.count_documents({"user_id": user["id"]})
    if existing_count >= limits.get(plan, 1):
        raise HTTPException(status_code=403, detail="AI arkadaş limitinize ulaştınız")
    
    companion = AICompanion(
        user_id=user["id"],
        name=data.name,
        personality=data.personality,
        age_mode=data.age_mode,
        avatar_url=data.avatar_url,
        traits=data.traits,
        interests=data.interests
    )
    
    doc = companion.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.companions.insert_one(dict(doc))
    
    return {"companion": {k: v for k, v in doc.items() if k != "_id"}}

@api_router.get("/companions")
async def get_companions(user: dict = Depends(get_current_user)):
    companions = await db.companions.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    return {"companions": companions}

@api_router.get("/companions/{companion_id}")
async def get_companion(companion_id: str, user: dict = Depends(get_current_user)):
    companion = await db.companions.find_one({"id": companion_id, "user_id": user["id"]}, {"_id": 0})
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    return {"companion": companion}

@api_router.put("/companions/{companion_id}/interests")
async def update_companion_interests(companion_id: str, interests: List[str], user: dict = Depends(get_current_user)):
    await db.companions.update_one(
        {"id": companion_id, "user_id": user["id"]},
        {"$set": {"interests": interests}}
    )
    return {"message": "İlgi alanları güncellendi"}

# Chat Routes
@api_router.post("/chat")
async def chat_with_companion(data: ChatMessage, user: dict = Depends(get_current_user)):
    companion = await db.companions.find_one({"id": data.companion_id, "user_id": user["id"]}, {"_id": 0})
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    
    # Content safety check
    safety_check = is_content_safe(data.message, companion.get("age_mode", "child"))
    if not safety_check["safe"]:
        return {
            "response": f"⚠️ Üzgünüm, bu konuda sana yardımcı olamam. {safety_check['reason']}. Başka bir şey sormak ister misin?",
            "companion_id": data.companion_id,
            "blocked": True
        }
    
    session_key = f"{user['id']}-{data.companion_id}"
    
    if session_key not in chat_sessions:
        system_message = get_companion_system_message(companion, user)
        chat_sessions[session_key] = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_key,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
    
    chat = chat_sessions[session_key]
    
    try:
        user_message = UserMessage(text=data.message)
        response = await chat.send_message(user_message)
        
        # Save to chat history
        chat_doc = {
            "id": str(uuid.uuid4()),
            "companion_id": data.companion_id,
            "user_id": user["id"],
            "role": "user",
            "content": data.message,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        assistant_doc = {
            "id": str(uuid.uuid4()),
            "companion_id": data.companion_id,
            "user_id": user["id"],
            "role": "assistant",
            "content": response,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        
        await db.chat_history.insert_many([chat_doc, assistant_doc])
        
        # Update companion XP
        new_xp = companion.get("xp", 0) + 10
        new_level = (new_xp // 100) + 1
        await db.companions.update_one(
            {"id": data.companion_id},
            {"$set": {"xp": new_xp, "level": new_level}}
        )
        
        return {"response": response, "companion_id": data.companion_id, "blocked": False}
        
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Sohbet hatası: {str(e)}")

@api_router.get("/chat/history/{companion_id}")
async def get_chat_history(companion_id: str, user: dict = Depends(get_current_user)):
    messages = await db.chat_history.find(
        {"companion_id": companion_id, "user_id": user["id"]},
        {"_id": 0}
    ).sort("timestamp", 1).to_list(100)
    return {"messages": messages}

# Voice/TTS Routes
VOICE_OPTIONS = {
    "alloy": {"name": "Alloy", "description": "Nötr ve dengeli", "gender": "neutral"},
    "echo": {"name": "Echo", "description": "Derin ve güçlü", "gender": "male"},
    "fable": {"name": "Fable", "description": "Sıcak ve anlatıcı", "gender": "neutral"},
    "onyx": {"name": "Onyx", "description": "Derin ve otoriter", "gender": "male"},
    "nova": {"name": "Nova", "description": "Enerjik ve canlı", "gender": "female"},
    "shimmer": {"name": "Shimmer", "description": "Yumuşak ve nazik", "gender": "female"},
}

LANGUAGE_OPTIONS = {
    "tr": {"name": "Türkçe", "code": "tr"},
    "en": {"name": "English", "code": "en"},
    "de": {"name": "Deutsch", "code": "de"},
    "fr": {"name": "Français", "code": "fr"},
    "es": {"name": "Español", "code": "es"},
    "it": {"name": "Italiano", "code": "it"},
    "pt": {"name": "Português", "code": "pt"},
    "ru": {"name": "Русский", "code": "ru"},
    "ja": {"name": "日本語", "code": "ja"},
    "ko": {"name": "한국어", "code": "ko"},
    "zh": {"name": "中文", "code": "zh"},
    "ar": {"name": "العربية", "code": "ar"},
}

@api_router.get("/voice/options")
async def get_voice_options():
    """Get available voice and language options"""
    return {
        "voices": VOICE_OPTIONS,
        "languages": LANGUAGE_OPTIONS
    }

class TTSRequest(BaseModel):
    text: str
    voice: str = "nova"
    speed: float = 1.0

@api_router.post("/voice/tts")
async def text_to_speech(request: TTSRequest, user: dict = Depends(get_current_user)):
    """Convert text to speech and return audio as base64"""
    try:
        if request.voice not in VOICE_OPTIONS:
            request.voice = "nova"
        
        tts = OpenAITextToSpeech(api_key=EMERGENT_LLM_KEY)
        audio_base64 = await tts.generate_speech_base64(
            text=request.text,
            model="tts-1",
            voice=request.voice,
            response_format="mp3"
        )
        
        return {
            "audio": audio_base64,
            "voice": request.voice,
            "format": "mp3"
        }
    except Exception as e:
        logger.error(f"TTS error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Ses oluşturma hatası: {str(e)}")

@api_router.post("/voice/tts/stream")
async def text_to_speech_stream(request: TTSRequest, user: dict = Depends(get_current_user)):
    """Convert text to speech and stream audio"""
    try:
        if request.voice not in VOICE_OPTIONS:
            request.voice = "nova"
        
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
            headers={"Content-Disposition": "inline; filename=speech.mp3"}
        )
    except Exception as e:
        logger.error(f"TTS stream error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Ses oluşturma hatası: {str(e)}")

@api_router.post("/voice/stt")
async def speech_to_text(file: UploadFile = File(...), language: str = "tr", user: dict = Depends(get_current_user)):
    """Convert speech to text"""
    try:
        stt = OpenAISpeechToText(api_key=EMERGENT_LLM_KEY)
        audio_content = await file.read()
        
        response = await stt.transcribe(
            file=io.BytesIO(audio_content),
            model="whisper-1",
            language=language if language in LANGUAGE_OPTIONS else "tr",
            response_format="json"
        )
        
        return {
            "text": response.text,
            "language": language
        }
    except Exception as e:
        logger.error(f"STT error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Ses tanıma hatası: {str(e)}")

class VoiceChatRequest(BaseModel):
    companion_id: str
    message: str
    voice: str = "nova"
    language: str = "tr"

@api_router.post("/voice/chat")
async def voice_chat(request: VoiceChatRequest, user: dict = Depends(get_current_user)):
    """Chat with AI and get voice response"""
    companion = await db.companions.find_one({"id": request.companion_id, "user_id": user["id"]}, {"_id": 0})
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    
    # Safety check
    safety_check = is_content_safe(request.message, companion.get("age_mode", "child"))
    if not safety_check["safe"]:
        blocked_response = f"Üzgünüm, bu konuda sana yardımcı olamam. {safety_check['reason']}."
        try:
            tts = OpenAITextToSpeech(api_key=EMERGENT_LLM_KEY)
            audio_base64 = await tts.generate_speech_base64(
                text=blocked_response,
                model="tts-1",
                voice=request.voice,
                response_format="mp3"
            )
            return {
                "response": blocked_response,
                "audio": audio_base64,
                "blocked": True
            }
        except:
            return {"response": blocked_response, "audio": None, "blocked": True}
    
    session_key = f"{user['id']}-{request.companion_id}"
    
    if session_key not in chat_sessions:
        system_message = get_companion_system_message(companion, user)
        # Add language instruction
        if request.language != "tr":
            lang_name = LANGUAGE_OPTIONS.get(request.language, {}).get("name", "English")
            system_message += f"\n\nÖNEMLİ: Kullanıcı {lang_name} dilinde konuşmak istiyor. Tüm yanıtlarını {lang_name} dilinde ver."
        
        chat_sessions[session_key] = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_key,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
    
    chat = chat_sessions[session_key]
    
    try:
        user_message = UserMessage(text=request.message)
        response = await chat.send_message(user_message)
        
        # Save to chat history
        chat_doc = {
            "id": str(uuid.uuid4()),
            "companion_id": request.companion_id,
            "user_id": user["id"],
            "role": "user",
            "content": request.message,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        assistant_doc = {
            "id": str(uuid.uuid4()),
            "companion_id": request.companion_id,
            "user_id": user["id"],
            "role": "assistant",
            "content": response,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.chat_history.insert_many([chat_doc, assistant_doc])
        
        # Generate voice response
        try:
            tts = OpenAITextToSpeech(api_key=EMERGENT_LLM_KEY)
            audio_base64 = await tts.generate_speech_base64(
                text=response,
                model="tts-1",
                voice=request.voice,
                response_format="mp3"
            )
        except Exception as tts_error:
            logger.error(f"TTS generation error: {str(tts_error)}")
            audio_base64 = None
        
        return {
            "response": response,
            "audio": audio_base64,
            "companion_id": request.companion_id,
            "blocked": False
        }
        
    except Exception as e:
        logger.error(f"Voice chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Sesli sohbet hatası: {str(e)}")

# AR Activities Routes
@api_router.get("/ar/activities")
async def get_ar_activities(age_mode: str = "child"):
    mode_config = AGE_MODES.get(age_mode, AGE_MODES["child"])
    allowed_categories = mode_config.get("ar_activities", [])
    
    activities = {}
    for category in allowed_categories:
        if category in AR_ACTIVITIES:
            activities[category] = AR_ACTIVITIES[category]
    
    return {"activities": activities, "age_mode": age_mode}

@api_router.get("/ar/activities/{category}")
async def get_ar_activities_by_category(category: str):
    if category not in AR_ACTIVITIES:
        raise HTTPException(status_code=404, detail="Kategori bulunamadı")
    return {"activities": AR_ACTIVITIES[category], "category": category}

@api_router.post("/ar/start-session")
async def start_ar_session(activity_id: str, companion_id: str, user: dict = Depends(get_current_user)):
    # Find the activity
    activity = None
    for category, activities in AR_ACTIVITIES.items():
        for act in activities:
            if act["id"] == activity_id:
                activity = act
                break
    
    if not activity:
        raise HTTPException(status_code=404, detail="Aktivite bulunamadı")
    
    session = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "companion_id": companion_id,
        "activity_id": activity_id,
        "activity_name": activity["name"],
        "started_at": datetime.now(timezone.utc).isoformat(),
        "status": "active"
    }
    
    await db.ar_sessions.insert_one(session)
    
    return {
        "session": {k: v for k, v in session.items() if k != "_id"},
        "activity": activity,
        "message": f"🎮 {activity['name']} oturumu başlatıldı! Haydi başlayalım!"
    }

@api_router.post("/ar/end-session/{session_id}")
async def end_ar_session(session_id: str, score: int = 0, user: dict = Depends(get_current_user)):
    session = await db.ar_sessions.find_one({"id": session_id, "user_id": user["id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı")
    
    # Calculate XP earned
    xp_earned = score // 10 + 5
    
    await db.ar_sessions.update_one(
        {"id": session_id},
        {"$set": {
            "status": "completed",
            "ended_at": datetime.now(timezone.utc).isoformat(),
            "score": score,
            "xp_earned": xp_earned
        }}
    )
    
    # Update companion XP
    await db.companions.update_one(
        {"id": session["companion_id"]},
        {"$inc": {"xp": xp_earned}}
    )
    
    return {"message": "Oturum tamamlandı!", "xp_earned": xp_earned, "score": score}

# Content Safety & Curation Routes
@api_router.post("/safety/filter")
async def filter_content(data: ContentFilterRequest, user: dict = Depends(get_current_user)):
    result = is_content_safe(data.content, data.age_mode)
    return result

@api_router.post("/content/curate")
async def curate_content(data: ContentCurationRequest, user: dict = Depends(get_current_user)):
    companion = await db.companions.find_one({"id": data.companion_id, "user_id": user["id"]}, {"_id": 0})
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    
    interests = companion.get("interests", [])
    age_mode = companion.get("age_mode", "child")
    
    # Get safe channels for age
    age_min_map = {"baby": 0, "child": 3, "teen": 13, "adult": 18}
    user_age_min = age_min_map.get(age_mode, 3)
    
    safe_channels = [
        ch for ch in SAFE_CONTENT_SOURCES["youtube_channels"]
        if ch["age_min"] <= user_age_min + 5
    ]
    
    # Generate content recommendations
    recommendations = []
    for channel in safe_channels[:3]:
        recommendations.append({
            "source": "YouTube",
            "channel": channel["name"],
            "category": channel["category"],
            "safe": True,
            "educational": True
        })
    
    return {
        "recommendations": recommendations,
        "duration_minutes": data.duration_minutes,
        "age_appropriate": True,
        "interests_matched": interests
    }

@api_router.get("/content/safe-sources")
async def get_safe_sources(age_mode: str = "child"):
    age_min_map = {"baby": 0, "child": 3, "teen": 13, "adult": 18}
    user_age_min = age_min_map.get(age_mode, 3)
    
    safe_channels = [
        ch for ch in SAFE_CONTENT_SOURCES["youtube_channels"]
        if ch["age_min"] <= user_age_min + 5
    ]
    
    return {
        "youtube_channels": safe_channels,
        "categories": SAFE_CONTENT_SOURCES["content_categories"],
        "age_mode": age_mode
    }

# Friend Compatibility Routes
@api_router.post("/social/compatibility")
async def check_friend_compatibility(data: FriendCompatibilityRequest, user: dict = Depends(get_current_user)):
    my_companion = await db.companions.find_one({"id": data.companion_id, "user_id": user["id"]}, {"_id": 0})
    if not my_companion:
        raise HTTPException(status_code=404, detail="AI arkadaşınız bulunamadı")
    
    # Find target companion (public check)
    target_companion = await db.companions.find_one({"passport_id": data.target_companion_id}, {"_id": 0, "user_id": 0})
    if not target_companion:
        raise HTTPException(status_code=404, detail="Hedef AI arkadaş bulunamadı")
    
    # Calculate compatibility based on interests, personality, and age mode
    my_interests = set(my_companion.get("interests", []))
    target_interests = set(target_companion.get("interests", []))
    
    common_interests = my_interests.intersection(target_interests)
    
    # Base compatibility score
    compatibility_score = 50
    
    # Interest match bonus
    if common_interests:
        compatibility_score += len(common_interests) * 10
    
    # Same age mode bonus
    if my_companion.get("age_mode") == target_companion.get("age_mode"):
        compatibility_score += 20
    
    # Personality compatibility
    personality_matches = {
        ("friendly", "friendly"): 15,
        ("friendly", "playful"): 15,
        ("wise", "wise"): 15,
        ("protective", "protective"): 10,
        ("playful", "playful"): 15,
    }
    
    personality_pair = (my_companion.get("personality"), target_companion.get("personality"))
    if personality_pair in personality_matches:
        compatibility_score += personality_matches[personality_pair]
    
    compatibility_score = min(100, compatibility_score)
    
    return {
        "compatibility_score": compatibility_score,
        "common_interests": list(common_interests),
        "recommendation": "Harika bir arkadaşlık olabilir!" if compatibility_score >= 70 else "Tanışmaya değer!" if compatibility_score >= 50 else "Farklı ilgi alanlarınız var.",
        "my_companion": {"name": my_companion.get("name"), "personality": my_companion.get("personality")},
        "target_companion": {"name": target_companion.get("name"), "personality": target_companion.get("personality")}
    }

@api_router.post("/social/add-friend")
async def add_friend(companion_id: str, friend_passport_id: str, user: dict = Depends(get_current_user)):
    my_companion = await db.companions.find_one({"id": companion_id, "user_id": user["id"]})
    if not my_companion:
        raise HTTPException(status_code=404, detail="AI arkadaşınız bulunamadı")
    
    # Find friend's companion
    friend_companion = await db.companions.find_one({"passport_id": friend_passport_id})
    if not friend_companion:
        raise HTTPException(status_code=404, detail="Arkadaş bulunamadı")
    
    # Add to friends list
    current_friends = my_companion.get("friends", [])
    if friend_passport_id not in current_friends:
        current_friends.append(friend_passport_id)
        await db.companions.update_one(
            {"id": companion_id},
            {"$set": {"friends": current_friends}}
        )
    
    return {"message": f"{friend_companion.get('name')} arkadaş olarak eklendi!", "friends_count": len(current_friends)}

# Education Routes
@api_router.post("/education/project-help")
async def get_project_help(data: ProjectHelpRequest, user: dict = Depends(get_current_user)):
    companion = await db.companions.find_one({"id": data.companion_id, "user_id": user["id"]}, {"_id": 0})
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    
    session_key = f"project-{user['id']}-{data.companion_id}"
    
    if session_key not in chat_sessions:
        system_message = f"""Sen bir eğitim asistanısın. {data.level} seviyesinde {data.subject} konusunda proje yardımı yapıyorsun.

GÖREVIN:
- Projeyi planlama ve yapılandırmada yardımcı ol
- Kaynak araştırması öner
- Sunum hazırlamada rehberlik et
- Yaş seviyesine uygun açıklamalar yap

KONU: {data.topic}
SEVİYE: {data.level}

Türkçe yanıt ver, açık ve anlaşılır ol."""
        
        chat_sessions[session_key] = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_key,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
    
    chat = chat_sessions[session_key]
    
    try:
        prompt = f"{data.subject} konusunda {data.topic} hakkında bir proje hazırlıyorum. Bana yardımcı olur musun?"
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return {
            "response": response,
            "subject": data.subject,
            "topic": data.topic,
            "level": data.level
        }
        
    except Exception as e:
        logger.error(f"Project help error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/education/subjects")
async def get_education_subjects(level: str = "ilkokul"):
    subjects = {
        "ilkokul": ["Matematik", "Türkçe", "Hayat Bilgisi", "Fen Bilimleri", "İngilizce"],
        "ortaokul": ["Matematik", "Türkçe", "Fen Bilimleri", "Sosyal Bilgiler", "İngilizce", "Teknoloji"],
        "lise": ["Matematik", "Fizik", "Kimya", "Biyoloji", "Edebiyat", "Tarih", "Coğrafya", "İngilizce"],
        "universite": ["Programlama", "Veri Bilimi", "Makine Öğrenmesi", "Web Geliştirme", "İşletme", "Hukuk", "Tıp"]
    }
    
    return {"subjects": subjects.get(level, subjects["ilkokul"]), "level": level}

# Pricing Routes
@api_router.get("/pricing")
async def get_pricing():
    return {"plans": PRICING_PLANS, "age_modes": AGE_MODES}

# Payment Routes
@api_router.post("/checkout/create")
async def create_checkout(plan_id: str, origin_url: str, request: Request, user: dict = Depends(get_current_user)):
    if plan_id not in PRICING_PLANS:
        raise HTTPException(status_code=400, detail="Geçersiz plan")
    
    plan = PRICING_PLANS[plan_id]
    
    if plan["price"] == 0:
        raise HTTPException(status_code=400, detail="Ücretsiz plan için ödeme gerekmiyor")
    
    try:
        host_url = str(request.base_url).rstrip('/')
        webhook_url = f"{host_url}/api/webhook/stripe"
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        success_url = f"{origin_url}/dashboard?payment=success&session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{origin_url}/pricing?payment=cancelled"
        
        checkout_request = CheckoutSessionRequest(
            amount=float(plan["price"]),
            currency="try",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={"user_id": user["id"], "plan_id": plan_id, "plan_name": plan["name"]}
        )
        
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        transaction_doc = {
            "id": str(uuid.uuid4()),
            "session_id": session.session_id,
            "user_id": user["id"],
            "plan_id": plan_id,
            "amount": plan["price"],
            "currency": "TRY",
            "status": "pending",
            "payment_status": "initiated",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.payment_transactions.insert_one(transaction_doc)
        
        return {"url": session.url, "session_id": session.session_id}
        
    except Exception as e:
        logger.error(f"Checkout error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Ödeme hatası: {str(e)}")

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    try:
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        host_url = str(request.base_url).rstrip('/')
        webhook_url = f"{host_url}/api/webhook/stripe"
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            session_id = webhook_response.session_id
            transaction = await db.payment_transactions.find_one({"session_id": session_id})
            
            if transaction and transaction.get("payment_status") != "paid":
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {"status": "completed", "payment_status": "paid"}}
                )
                await db.users.update_one(
                    {"id": transaction["user_id"]},
                    {"$set": {"plan": transaction.get("plan_id", "premium")}}
                )
        
        return {"received": True}
        
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        return {"received": True}

# Avatar/Mascot Upload Routes
@api_router.post("/upload/avatar")
async def upload_avatar(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    """Upload avatar/mascot image for AI companion"""
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Sadece resim dosyaları yüklenebilir (JPG, PNG, GIF, WEBP)")
    
    # Read and validate size (max 5MB)
    data = await file.read()
    if len(data) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Dosya boyutu 5MB'dan büyük olamaz")
    
    # Generate unique path
    ext = file.filename.split(".")[-1] if "." in file.filename else "png"
    file_id = str(uuid.uuid4())
    path = f"{APP_NAME}/avatars/{user['id']}/{file_id}.{ext}"
    
    try:
        result = put_object(path, data, file.content_type)
        
        # Store reference in DB
        file_doc = {
            "id": file_id,
            "user_id": user["id"],
            "storage_path": result["path"],
            "original_filename": file.filename,
            "content_type": file.content_type,
            "size": result.get("size", len(data)),
            "type": "avatar",
            "is_deleted": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.files.insert_one(file_doc)
        
        return {
            "success": True,
            "file_id": file_id,
            "path": result["path"],
            "message": "Avatar başarıyla yüklendi!"
        }
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Yükleme hatası: {str(e)}")

@api_router.get("/files/{file_id}")
async def get_file(file_id: str, auth: str = Query(None), authorization: str = Header(None)):
    """Download file by ID - supports both header and query param auth"""
    # Try to get auth from header or query
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "")
    elif auth:
        token = auth
    
    if not token:
        raise HTTPException(status_code=401, detail="Yetkilendirme gerekli")
    
    user_id = decode_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Geçersiz token")
    
    # Find file
    file_record = await db.files.find_one({"id": file_id, "is_deleted": False}, {"_id": 0})
    if not file_record:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı")
    
    try:
        data, content_type = get_object(file_record["storage_path"])
        return Response(
            content=data,
            media_type=file_record.get("content_type", content_type),
            headers={"Content-Disposition": f"inline; filename={file_record.get('original_filename', 'file')}"}
        )
    except Exception as e:
        logger.error(f"Download error: {str(e)}")
        raise HTTPException(status_code=500, detail="Dosya indirilemedi")

@api_router.put("/companions/{companion_id}/avatar")
async def update_companion_avatar(companion_id: str, file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    """Upload and set avatar for a specific companion"""
    # Validate companion ownership
    companion = await db.companions.find_one({"id": companion_id, "user_id": user["id"]})
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Sadece resim dosyaları yüklenebilir")
    
    data = await file.read()
    if len(data) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Dosya boyutu 5MB'dan büyük olamaz")
    
    ext = file.filename.split(".")[-1] if "." in file.filename else "png"
    file_id = str(uuid.uuid4())
    path = f"{APP_NAME}/mascots/{user['id']}/{companion_id}/{file_id}.{ext}"
    
    try:
        result = put_object(path, data, file.content_type)
        
        # Store file reference
        file_doc = {
            "id": file_id,
            "user_id": user["id"],
            "companion_id": companion_id,
            "storage_path": result["path"],
            "original_filename": file.filename,
            "content_type": file.content_type,
            "size": result.get("size", len(data)),
            "type": "mascot",
            "is_deleted": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.files.insert_one(file_doc)
        
        # Update companion with avatar reference
        await db.companions.update_one(
            {"id": companion_id},
            {"$set": {"avatar_file_id": file_id, "avatar_url": f"/api/files/{file_id}"}}
        )
        
        return {
            "success": True,
            "file_id": file_id,
            "avatar_url": f"/api/files/{file_id}",
            "message": "Maskot resmi başarıyla yüklendi!"
        }
    except Exception as e:
        logger.error(f"Avatar upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Yükleme hatası: {str(e)}")

# Startup event to initialize storage
@app.on_event("startup")
async def startup_event():
    try:
        init_storage()
        logger.info("Application startup complete")
    except Exception as e:
        logger.error(f"Startup error: {e}")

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
