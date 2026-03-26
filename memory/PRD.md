# MEAI - Hayat Hayal Zeka Arkadaşı (Virtual Dream Companion)
## Product Requirements Document

---

## 1. Original Problem Statement
Kullanıcı, "JARVIS"-tarzı bir AI asistanı istedi. Bu daha sonra **meai.com** adlı ticari bir platforma dönüştü:
- Bebeklikten yetişkinliğe büyüyen bir yaşam arkadaşı AI
- AR aktiviteleri (spor, satranç, bale)
- Eğitim yardımı ve internet güvenliği
- Yüz tanıma ile arkadaş eşleştirme
- Özel 3D avatarlar
- Sesli etkileşim (STT ve TTS) - 12+ dil desteği
- **Apple ve Sony web sitelerini andıran premium tasarım**
- **Google'ın yıldızlı/hayal estetiği**

---

## 2. User Personas
1. **Ebeveynler**: Çocukları için güvenli, eğitici bir AI arkadaş arıyorlar
2. **Çocuklar (3-12)**: AR oyunlar, ödev yardımı, güvenli internet
3. **Gençler (13-18)**: Sınav hazırlık, kariyer rehberliği, sosyal destek
4. **Yetişkinler**: İş asistanı, sunum hazırlama, yaşam koçluğu

---

## 3. Core Requirements

### 3.1 Authentication & Users
- [x] Email/password kayıt ve giriş
- [x] JWT token bazlı kimlik doğrulama
- [x] Plan bazlı erişim (Starter, Premium, Family, Lifetime)

### 3.2 AI Companion System
- [x] Çoklu AI arkadaş oluşturma (plan limitli)
- [x] Kişilik seçimi (Arkadaş, Bilge, Eğlenceli, Koruyucu)
- [x] Yaş modları (Bebek, Çocuk, Genç, Yetişkin)
- [x] MEAI Pasaport sistemi (benzersiz ID)
- [x] XP ve seviye sistemi

### 3.3 Chat & Voice
- [x] Text-based AI chat (GPT-5.2)
- [x] Voice-to-text (OpenAI Whisper)
- [x] Text-to-speech (OpenAI TTS - 6 ses seçeneği)
- [x] 12 dil desteği (Türkçe, İngilizce, Almanca, vb.)
- [x] İçerik güvenliği filtreleme

### 3.4 AR Activities (MOCKED)
- [x] Spor aktiviteleri (basketbol, futbol, tenis)
- [x] Zeka oyunları (satranç, bulmaca, sudoku)
- [x] Sanat (bale, dans, çizim, müzik)
- [x] Eğitim (matematik, bilim, kodlama)

### 3.5 Safety & Content
- [x] Zararlı içerik filtreleme (epstein, şiddet, vb.)
- [x] Yaşa uygun içerik küratörü
- [x] Güvenli YouTube kanalları önerileri

### 3.6 Premium UI/UX
- [x] Apple/Sony tarzı minimalist tasarım
- [x] Yıldızlı/hayal temalı dark arka plan
- [x] Glassmorphism kartlar ve bileşenler
- [x] Outfit + Manrope tipografi
- [x] Mobil responsive tasarım
- [x] Framer Motion animasyonları

---

## 4. Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Tailwind CSS, Framer Motion, Shadcn/UI |
| Backend | FastAPI (Python), Motor (async MongoDB) |
| Database | MongoDB |
| AI/LLM | OpenAI GPT-5.2 (via Emergent Integrations) |
| Voice | OpenAI Whisper (STT), OpenAI TTS |
| Auth | JWT, bcrypt |
| Storage | Emergent Object Storage |

---

## 5. Implementation Status

### ✅ Completed (December 2025)
| Feature | Status | Date |
|---------|--------|------|
| JARVIS backend (GPT-5.2 chat) | Done | Dec 25 |
| MEAI platform pivot (Auth, Companions) | Done | Dec 25 |
| Dashboard & Landing UI | Done | Dec 25 |
| Image upload for avatars | Done | Dec 25 |
| Content safety filtering | Done | Dec 25 |
| AR activity mocking | Done | Dec 25 |
| Voice STT/TTS implementation | Done | Dec 26 |
| **Premium Apple/Sony redesign** | Done | Dec 26 |
| **Starfield background & glassmorphism** | Done | Dec 26 |
| **Mobile responsive design** | Done | Dec 26 |
| **User Onboarding Tour** | Done | Dec 26 |

### 🔄 Mocked Features
- AR game sessions (endpoint returns data, no actual AR)
- Smart home controls (mocked)
- Friend facial recognition (mocked)

### 📋 Backlog (Future)
| Priority | Feature |
|----------|---------|
| P1 | Real-time WebRTC voice streaming |
| P1 | Actual AR camera integration |
| P2 | Facial recognition for friend matching |
| P2 | Smart home integration (Home Assistant/Tuya) |
| P2 | Deep internet filtering logic |
| P3 | Google OAuth integration |

---

## 6. API Endpoints

### Auth
- `POST /api/auth/register` - Yeni kullanıcı kaydı
- `POST /api/auth/login` - Kullanıcı girişi
- `GET /api/auth/me` - Mevcut kullanıcı bilgisi

### Companions
- `POST /api/companions` - AI arkadaş oluştur
- `GET /api/companions` - Tüm arkadaşları listele
- `GET /api/companions/{id}` - Arkadaş detayı
- `PUT /api/companions/{id}/avatar` - Avatar yükle

### Chat & Voice
- `POST /api/chat` - Text mesaj gönder
- `GET /api/chat/history/{companion_id}` - Sohbet geçmişi
- `POST /api/voice/tts` - Text to Speech
- `POST /api/voice/stt` - Speech to Text
- `POST /api/voice/chat` - Voice chat (chat + TTS)

### Activities & Content
- `GET /api/ar/activities` - AR aktiviteleri listele
- `POST /api/safety/filter` - İçerik filtrele
- `POST /api/content/curate` - İçerik önerisi
- `GET /api/education/subjects` - Ders konuları

---

## 7. Database Schema

### users
```json
{
  "id": "uuid",
  "email": "string",
  "password": "hashed",
  "name": "string",
  "plan": "starter|premium|family|lifetime",
  "created_at": "datetime"
}
```

### companions
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "name": "string",
  "personality": "friendly|wise|playful|protective",
  "age_mode": "baby|child|teen|adult",
  "passport_id": "MEAI-XXXXXXXX",
  "level": "int",
  "xp": "int",
  "avatar_file_id": "uuid"
}
```

### chat_history
```json
{
  "id": "uuid",
  "companion_id": "uuid",
  "user_id": "uuid",
  "role": "user|assistant",
  "content": "string",
  "timestamp": "datetime"
}
```

---

## 8. Design System

### Colors
- Background: `#030305` (Deep space)
- Surface: `rgba(255,255,255,0.05)` (Glass)
- Glow Primary: `#8A9CFF` (Blue)
- Glow Secondary: `#FFD18A` (Gold)
- Text Primary: `rgba(255,255,255,0.95)`

### Typography
- Headings: Outfit (light weight, tight tracking)
- Body: Manrope (relaxed line height)

### Components
- Buttons: Rounded-full, white bg for primary
- Cards: Glassmorphism with backdrop-blur-2xl
- Inputs: Glass background with subtle border

---

## 9. Domain Setup Notes (for meai.com)

### GoDaddy DNS Configuration
Sitenizi meai.com domain'ine bağlamak için:

1. **Emergent Platform'dan deployment yapın** (Save to Github > Deploy)
2. **Deployment URL'nizi alın** (örn: meai-prod.emergentagent.com)
3. **GoDaddy DNS ayarlarına gidin**
4. **CNAME kaydı ekleyin**:
   - Name: `www`
   - Value: `your-deployment-url.emergentagent.com`
5. **A kaydı veya Forwarding ayarlayın** (kök domain için)

*Not: Tam deployment ve domain bağlantısı için Emergent Platform'un "Deploy" özelliğini kullanın.*

---

## 10. Test Credentials
- Email: Register dynamically
- Password: Any 6+ character password

---

## 11. Next Action Items
1. ⏳ Kullanıcı meai.com domain bağlantısı için deploy yapabilir
2. ⏳ Real-time voice streaming (WebRTC) eklenebilir
3. ⏳ Gerçek AR kamera entegrasyonu yapılabilir

---

*Last Updated: December 26, 2025*
*Version: 2.0 - Premium Apple/Sony Design*
