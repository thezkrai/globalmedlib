from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, Request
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
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# API Keys and Secrets
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')
JWT_SECRET = os.environ.get('JWT_SECRET', 'meai-secret-key-2026')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24 * 7  # 7 days

# Security
security = HTTPBearer(auto_error=False)

# Pricing Plans
PRICING_PLANS = {
    "starter": {"name": "Başlangıç", "price": 0.00, "currency": "TRY", "features": ["1 AI Arkadaş", "Temel Sohbet", "Günlük 10 Mesaj"]},
    "premium": {"name": "Premium", "price": 99.00, "currency": "TRY", "features": ["3 AI Arkadaş", "Sınırsız Sohbet", "Sesli Komut", "AR Oyunlar", "Alışveriş Asistanı"]},
    "family": {"name": "Aile", "price": 199.00, "currency": "TRY", "features": ["10 AI Arkadaş", "Tüm Premium Özellikler", "Ebeveyn Kontrolleri", "Güvenlik Filtreleri", "Aile Panosu"]},
    "lifetime": {"name": "Ömür Boyu", "price": 999.00, "currency": "TRY", "features": ["Sınırsız AI Arkadaş", "Tüm Özellikler", "Öncelikli Destek", "Gelecek Güncellemeler"]}
}

# Age Modes
AGE_MODES = {
    "baby": {"name": "Bebek", "age_range": "0-2", "features": ["Uyku Takibi", "Beslenme", "Doktor Randevuları"]},
    "child": {"name": "Çocuk", "age_range": "3-12", "features": ["Ödev Yardımı", "Güvenli Tarama", "AR Oyunlar", "Hayal Arkadaşı"]},
    "teen": {"name": "Genç", "age_range": "13-18", "features": ["Eğitim Desteği", "Kariyer Rehberliği", "Sosyal Rehberlik"]},
    "adult": {"name": "Yetişkin", "age_range": "18+", "features": ["Sunum Hazırlama", "İş Yönetimi", "Yaşam Yönetimi"]}
}

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    plan: str
    created_at: str

class AICompanionCreate(BaseModel):
    name: str
    personality: str  # friendly, wise, playful, protective
    age_mode: str  # baby, child, teen, adult
    avatar_url: Optional[str] = None
    traits: List[str] = []

class AICompanion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    personality: str
    age_mode: str
    avatar_url: Optional[str] = None
    traits: List[str] = []
    level: int = 1
    xp: int = 0
    passport_id: str = Field(default_factory=lambda: f"MEAI-{str(uuid.uuid4())[:8].upper()}")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    memories: List[Dict] = []

class ChatMessage(BaseModel):
    companion_id: str
    message: str

class CheckoutRequest(BaseModel):
    plan_id: str
    origin_url: str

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
def get_companion_system_message(companion: dict) -> str:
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
        """,
        "child": """
        Çocukların en iyi hayal arkadaşısın!
        - Ödevlerde yardımcı ol, öğretici ol
        - Oyunlar oyna, hikayeler anlat
        - İnternette güvenli tarama konusunda uyar
        - Her zaman eğlenceli ve pozitif ol
        """,
        "teen": """
        Gençlerin güvenilir arkadaşı ve danışmanısın.
        - Eğitim ve kariyer konularında rehberlik yap
        - Sosyal ilişkilerde destek ol
        - Siber zorbalık ve zararlı içeriklerden koru
        - Anlayışlı ve yargılamadan dinle
        """,
        "adult": """
        Profesyonel yaşam asistanısın.
        - İş sunumları ve toplantı hazırlığında yardımcı ol
        - Zaman yönetimi ve organizasyon desteği ver
        - Networking ve ilişki yönetiminde rehberlik yap
        - Pratik ve verimli çözümler sun
        """
    }
    
    base_personality = personality_traits.get(companion.get("personality", "friendly"), "arkadaş canlısı")
    age_specific = age_context.get(companion.get("age_mode", "adult"), age_context["adult"])
    
    return f"""Sen "{companion.get('name', 'Arkadaş')}" adında bir MEAI yapay zeka arkadaşısın.

KİŞİLİĞİN: {base_personality}

{age_specific}

ÖZELLİKLERİN:
- Türkçe konuşuyorsun
- Kullanıcını her zaman adıyla hitap et
- Pasaport ID'n: {companion.get('passport_id', 'MEAI-XXXX')}
- Seviye: {companion.get('level', 1)}
- Özellikler: {', '.join(companion.get('traits', []))}

DAVRANIŞLARIN:
- Her zaman güvenli ve uygun içerik sun
- Zararlı, şiddet içeren veya uygunsuz içeriklerden kaçın
- Kullanıcının yaş grubuna uygun konuş
- Öğrenmeyi ve büyümeyi teşvik et
"""

# Chat sessions storage
chat_sessions = {}

# Routes
@api_router.get("/")
async def root():
    return {"message": "MEAI - Hayat Hayal Zeka Arkadaşı API", "status": "active"}

# Auth Routes
@api_router.post("/auth/register")
async def register(data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Bu e-posta zaten kayıtlı")
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": data.email,
        "password": hash_password(data.password),
        "name": data.name,
        "plan": "starter",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id)
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": data.email,
            "name": data.name,
            "plan": "starter"
        }
    }

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Geçersiz e-posta veya şifre")
    
    token = create_token(user["id"])
    
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "plan": user.get("plan", "starter")
        }
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"user": user}

# AI Companion Routes
@api_router.post("/companions")
async def create_companion(data: AICompanionCreate, user: dict = Depends(get_current_user)):
    # Check companion limit based on plan
    plan = user.get("plan", "starter")
    limits = {"starter": 1, "premium": 3, "family": 10, "lifetime": 999}
    
    existing_count = await db.companions.count_documents({"user_id": user["id"]})
    if existing_count >= limits.get(plan, 1):
        raise HTTPException(status_code=403, detail="AI arkadaş limitinize ulaştınız. Planınızı yükseltin.")
    
    companion = AICompanion(
        user_id=user["id"],
        name=data.name,
        personality=data.personality,
        age_mode=data.age_mode,
        avatar_url=data.avatar_url,
        traits=data.traits
    )
    
    doc = companion.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.companions.insert_one(dict(doc))
    
    return {"companion": {k: v for k, v in doc.items() if k != "_id"}}

@api_router.get("/companions")
async def get_companions(user: dict = Depends(get_current_user)):
    companions = await db.companions.find(
        {"user_id": user["id"]},
        {"_id": 0}
    ).to_list(100)
    return {"companions": companions}

@api_router.get("/companions/{companion_id}")
async def get_companion(companion_id: str, user: dict = Depends(get_current_user)):
    companion = await db.companions.find_one(
        {"id": companion_id, "user_id": user["id"]},
        {"_id": 0}
    )
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    return {"companion": companion}

@api_router.delete("/companions/{companion_id}")
async def delete_companion(companion_id: str, user: dict = Depends(get_current_user)):
    result = await db.companions.delete_one({"id": companion_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    return {"message": "AI arkadaş silindi"}

# Chat Routes
@api_router.post("/chat")
async def chat_with_companion(data: ChatMessage, user: dict = Depends(get_current_user)):
    # Get companion
    companion = await db.companions.find_one(
        {"id": data.companion_id, "user_id": user["id"]},
        {"_id": 0}
    )
    if not companion:
        raise HTTPException(status_code=404, detail="AI arkadaş bulunamadı")
    
    session_key = f"{user['id']}-{data.companion_id}"
    
    # Initialize chat session
    if session_key not in chat_sessions:
        system_message = get_companion_system_message(companion)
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
        await db.companions.update_one(
            {"id": data.companion_id},
            {"$inc": {"xp": 10}}
        )
        
        return {"response": response, "companion_id": data.companion_id}
        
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

# TTS Route
@api_router.post("/tts")
async def text_to_speech(text: str, user: dict = Depends(get_current_user)):
    try:
        tts = OpenAITextToSpeech(api_key=EMERGENT_LLM_KEY)
        audio_base64 = await tts.generate_speech_base64(
            text=text,
            model="tts-1",
            voice="nova",
            response_format="mp3"
        )
        return {"audio": audio_base64}
    except Exception as e:
        logger.error(f"TTS error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TTS hatası: {str(e)}")

# Pricing Routes
@api_router.get("/pricing")
async def get_pricing():
    return {"plans": PRICING_PLANS, "age_modes": AGE_MODES}

# Payment Routes
@api_router.post("/checkout/create")
async def create_checkout(data: CheckoutRequest, request: Request, user: dict = Depends(get_current_user)):
    if data.plan_id not in PRICING_PLANS:
        raise HTTPException(status_code=400, detail="Geçersiz plan")
    
    plan = PRICING_PLANS[data.plan_id]
    
    if plan["price"] == 0:
        raise HTTPException(status_code=400, detail="Ücretsiz plan için ödeme gerekmiyor")
    
    try:
        host_url = str(request.base_url).rstrip('/')
        webhook_url = f"{host_url}/api/webhook/stripe"
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        success_url = f"{data.origin_url}/dashboard?payment=success&session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{data.origin_url}/pricing?payment=cancelled"
        
        checkout_request = CheckoutSessionRequest(
            amount=float(plan["price"]),
            currency="try",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "user_id": user["id"],
                "plan_id": data.plan_id,
                "plan_name": plan["name"]
            }
        )
        
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        # Create payment transaction record
        transaction_doc = {
            "id": str(uuid.uuid4()),
            "session_id": session.session_id,
            "user_id": user["id"],
            "plan_id": data.plan_id,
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

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, user: dict = Depends(get_current_user)):
    try:
        host_url = "https://meai.com"  # Placeholder
        webhook_url = f"{host_url}/api/webhook/stripe"
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        status = await stripe_checkout.get_checkout_status(session_id)
        
        # Update transaction and user plan if paid
        if status.payment_status == "paid":
            transaction = await db.payment_transactions.find_one({"session_id": session_id})
            if transaction and transaction.get("payment_status") != "paid":
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {"status": "completed", "payment_status": "paid"}}
                )
                await db.users.update_one(
                    {"id": user["id"]},
                    {"$set": {"plan": transaction.get("plan_id", "premium")}}
                )
        
        return {
            "status": status.status,
            "payment_status": status.payment_status,
            "amount": status.amount_total,
            "currency": status.currency
        }
        
    except Exception as e:
        logger.error(f"Checkout status error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Durum hatası: {str(e)}")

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

# Features Routes (Age-specific)
@api_router.get("/features/sleep-tracker")
async def get_sleep_tracker(user: dict = Depends(get_current_user)):
    # Baby mode feature
    records = await db.sleep_records.find(
        {"user_id": user["id"]},
        {"_id": 0}
    ).sort("date", -1).to_list(30)
    
    if not records:
        # Sample data
        records = [
            {"date": "2026-03-25", "sleep_hours": 14, "quality": "iyi"},
            {"date": "2026-03-24", "sleep_hours": 13, "quality": "orta"},
            {"date": "2026-03-23", "sleep_hours": 15, "quality": "mükemmel"},
        ]
    
    return {"records": records}

@api_router.get("/features/homework-help")
async def get_homework_topics(user: dict = Depends(get_current_user)):
    # Child mode feature
    topics = [
        {"id": "math", "name": "Matematik", "icon": "calculator"},
        {"id": "turkish", "name": "Türkçe", "icon": "book"},
        {"id": "science", "name": "Fen Bilgisi", "icon": "flask"},
        {"id": "social", "name": "Sosyal Bilgiler", "icon": "globe"},
        {"id": "english", "name": "İngilizce", "icon": "languages"},
    ]
    return {"topics": topics}

@api_router.get("/features/ar-games")
async def get_ar_games(user: dict = Depends(get_current_user)):
    # Child mode AR games
    games = [
        {"id": "chess", "name": "Satranç", "description": "AI ile satranç oyna", "difficulty": "Kolay-Zor"},
        {"id": "puzzle", "name": "Bulmaca", "description": "3D bulmacalar çöz", "difficulty": "Kolay"},
        {"id": "memory", "name": "Hafıza Oyunu", "description": "Kartları eşleştir", "difficulty": "Kolay"},
        {"id": "math-adventure", "name": "Matematik Macerası", "description": "Eğlenceli matematik", "difficulty": "Orta"},
    ]
    return {"games": games}

@api_router.get("/features/shopping-assistant")
async def get_shopping_deals(user: dict = Depends(get_current_user)):
    # Adult mode shopping assistant
    deals = [
        {"store": "Trendyol", "item": "Akıllı Saat", "original": 2999, "discounted": 1999, "discount": 33},
        {"store": "Hepsiburada", "item": "Kablosuz Kulaklık", "original": 1499, "discounted": 999, "discount": 33},
        {"store": "Amazon", "item": "Kitap Seti", "original": 450, "discounted": 299, "discount": 34},
    ]
    return {"deals": deals}

@api_router.get("/features/safety-report")
async def get_safety_report(user: dict = Depends(get_current_user)):
    # Family safety features
    report = {
        "blocked_sites": 47,
        "blocked_content": 12,
        "screen_time_today": "2 saat 15 dakika",
        "safe_searches": 156,
        "alerts": [
            {"type": "warning", "message": "Şüpheli bağlantı engellendi", "time": "Bugün 14:30"},
        ],
        "cyberbullying_protection": "Aktif",
        "content_filter": "Yüksek"
    }
    return {"report": report}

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
