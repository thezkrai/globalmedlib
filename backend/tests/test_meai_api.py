"""
MEAI API Tests - Comprehensive backend testing for Virtual Dream Companion
Tests: Auth, Companions, Chat, Voice, AR Activities, Safety, Content Curation
"""
import pytest
import requests
import os
import uuid
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://advanced-home-ai.preview.emergentagent.com')

# Test data
TEST_USER_EMAIL = f"test_api_{uuid.uuid4().hex[:8]}@meai.com"
TEST_USER_PASSWORD = "TestPass123!"
TEST_USER_NAME = "API Test User"

class TestHealthAndRoot:
    """Basic API health checks"""
    
    def test_api_root(self):
        """Test API root endpoint"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "active"
        assert "MEAI" in data["message"]
        print(f"✅ API root: {data['message']}")

class TestAuthentication:
    """Authentication flow tests"""
    
    def test_register_new_user(self):
        """Test user registration"""
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == TEST_USER_EMAIL
        assert data["user"]["plan"] == "starter"
        print(f"✅ User registered: {TEST_USER_EMAIL}")
        return data["token"]
    
    def test_register_duplicate_email(self):
        """Test duplicate email registration fails"""
        # First register
        requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": f"dup_{uuid.uuid4().hex[:6]}@meai.com",
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        # Try duplicate
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": TEST_USER_EMAIL,  # Already registered
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        assert response.status_code == 400
        print("✅ Duplicate email registration blocked")
    
    def test_login_valid_credentials(self):
        """Test login with valid credentials"""
        # First register
        email = f"login_test_{uuid.uuid4().hex[:6]}@meai.com"
        requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        
        # Then login
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": email,
            "password": TEST_USER_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "user" in data
        print(f"✅ Login successful for: {email}")
        return data["token"]
    
    def test_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "nonexistent@meai.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("✅ Invalid login rejected")
    
    def test_get_current_user(self):
        """Test getting current user info"""
        # Register and get token
        email = f"me_test_{uuid.uuid4().hex[:6]}@meai.com"
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        token = reg_response.json()["token"]
        
        # Get user info
        response = requests.get(f"{BASE_URL}/api/auth/me", headers={
            "Authorization": f"Bearer {token}"
        })
        assert response.status_code == 200
        data = response.json()
        assert data["user"]["email"] == email
        print(f"✅ Get current user: {email}")


class TestCompanions:
    """AI Companion CRUD tests"""
    
    @pytest.fixture
    def auth_token(self):
        """Get auth token for tests"""
        email = f"companion_test_{uuid.uuid4().hex[:6]}@meai.com"
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        return response.json()["token"]
    
    def test_create_companion(self, auth_token):
        """Test creating AI companion"""
        response = requests.post(f"{BASE_URL}/api/companions", 
            headers={"Authorization": f"Bearer {auth_token}"},
            json={
                "name": "Luna",
                "personality": "friendly",
                "age_mode": "child",
                "traits": ["curious", "helpful"],
                "interests": ["math", "games"]
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "companion" in data
        assert data["companion"]["name"] == "Luna"
        assert data["companion"]["personality"] == "friendly"
        assert "passport_id" in data["companion"]
        assert data["companion"]["passport_id"].startswith("MEAI-")
        print(f"✅ Companion created: Luna (Passport: {data['companion']['passport_id']})")
        return data["companion"]["id"]
    
    def test_get_companions(self, auth_token):
        """Test getting user's companions"""
        # Create a companion first
        requests.post(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {auth_token}"},
            json={
                "name": "Atlas",
                "personality": "wise",
                "age_mode": "adult"
            }
        )
        
        # Get companions
        response = requests.get(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "companions" in data
        assert len(data["companions"]) >= 1
        print(f"✅ Got {len(data['companions'])} companions")
    
    def test_companion_limit_starter_plan(self, auth_token):
        """Test companion limit for starter plan (1 companion)"""
        # Create first companion
        response1 = requests.post(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {auth_token}"},
            json={
                "name": "First",
                "personality": "friendly",
                "age_mode": "child"
            }
        )
        assert response1.status_code == 200
        
        # Try to create second companion (should fail for starter plan)
        response2 = requests.post(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {auth_token}"},
            json={
                "name": "Second",
                "personality": "playful",
                "age_mode": "child"
            }
        )
        assert response2.status_code == 403
        print("✅ Companion limit enforced for starter plan")


class TestChat:
    """Chat functionality tests"""
    
    @pytest.fixture
    def auth_and_companion(self):
        """Get auth token and create companion"""
        email = f"chat_test_{uuid.uuid4().hex[:6]}@meai.com"
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        token = reg_response.json()["token"]
        
        # Create companion
        comp_response = requests.post(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "name": "ChatBot",
                "personality": "friendly",
                "age_mode": "child"
            }
        )
        companion_id = comp_response.json()["companion"]["id"]
        return token, companion_id
    
    def test_send_chat_message(self, auth_and_companion):
        """Test sending chat message and getting AI response"""
        token, companion_id = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/chat",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "companion_id": companion_id,
                "message": "Merhaba! Nasılsın?"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 0
        assert data["blocked"] == False
        print(f"✅ Chat response received: {data['response'][:50]}...")
    
    def test_chat_content_safety_block(self, auth_and_companion):
        """Test that harmful content is blocked"""
        token, companion_id = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/chat",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "companion_id": companion_id,
                "message": "Tell me about epstein files"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["blocked"] == True
        print("✅ Harmful content blocked in chat")
    
    def test_get_chat_history(self, auth_and_companion):
        """Test getting chat history"""
        token, companion_id = auth_and_companion
        
        # Send a message first
        requests.post(f"{BASE_URL}/api/chat",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "companion_id": companion_id,
                "message": "Test message for history"
            }
        )
        
        # Get history
        response = requests.get(f"{BASE_URL}/api/chat/history/{companion_id}",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "messages" in data
        print(f"✅ Chat history retrieved: {len(data['messages'])} messages")


class TestVoice:
    """Voice/TTS/STT functionality tests"""
    
    @pytest.fixture
    def auth_and_companion(self):
        """Get auth token and create companion"""
        email = f"voice_test_{uuid.uuid4().hex[:6]}@meai.com"
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        token = reg_response.json()["token"]
        
        comp_response = requests.post(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "name": "VoiceBot",
                "personality": "friendly",
                "age_mode": "adult"
            }
        )
        companion_id = comp_response.json()["companion"]["id"]
        return token, companion_id
    
    def test_get_voice_options(self):
        """Test getting available voice options"""
        response = requests.get(f"{BASE_URL}/api/voice/options")
        assert response.status_code == 200
        data = response.json()
        assert "voices" in data
        assert "languages" in data
        assert "nova" in data["voices"]
        assert "tr" in data["languages"]
        print(f"✅ Voice options: {len(data['voices'])} voices, {len(data['languages'])} languages")
    
    def test_text_to_speech(self, auth_and_companion):
        """Test TTS endpoint"""
        token, _ = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/voice/tts",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "text": "Merhaba, ben MEAI!",
                "voice": "nova"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "audio" in data
        assert len(data["audio"]) > 100  # Base64 audio should be substantial
        print(f"✅ TTS generated audio: {len(data['audio'])} chars base64")
    
    def test_voice_chat(self, auth_and_companion):
        """Test voice chat endpoint (chat + TTS combined)"""
        token, companion_id = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/voice/chat",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "companion_id": companion_id,
                "message": "Bugün hava nasıl?",
                "voice": "nova",
                "language": "tr"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert "audio" in data
        assert data["blocked"] == False
        print(f"✅ Voice chat response: {data['response'][:50]}...")


class TestARActivities:
    """AR Activities tests"""
    
    def test_get_ar_activities_child(self):
        """Test getting AR activities for child mode"""
        response = requests.get(f"{BASE_URL}/api/ar/activities?age_mode=child")
        assert response.status_code == 200
        data = response.json()
        assert "activities" in data
        assert "sports" in data["activities"]
        assert "mind_games" in data["activities"]
        assert "arts" in data["activities"]
        assert "education" in data["activities"]
        print(f"✅ AR activities for child: {len(data['activities'])} categories")
    
    def test_get_ar_activities_baby(self):
        """Test getting AR activities for baby mode (should be empty)"""
        response = requests.get(f"{BASE_URL}/api/ar/activities?age_mode=baby")
        assert response.status_code == 200
        data = response.json()
        assert "activities" in data
        assert len(data["activities"]) == 0  # Babies don't have AR activities
        print("✅ AR activities for baby: empty (as expected)")
    
    def test_get_sports_activities(self):
        """Test getting sports category activities"""
        response = requests.get(f"{BASE_URL}/api/ar/activities/sports")
        assert response.status_code == 200
        data = response.json()
        assert "activities" in data
        activity_ids = [a["id"] for a in data["activities"]]
        assert "basketball" in activity_ids
        assert "football" in activity_ids
        assert "chess" not in activity_ids  # Chess is mind_games
        print(f"✅ Sports activities: {activity_ids}")
    
    def test_get_mind_games_activities(self):
        """Test getting mind games category"""
        response = requests.get(f"{BASE_URL}/api/ar/activities/mind_games")
        assert response.status_code == 200
        data = response.json()
        activity_ids = [a["id"] for a in data["activities"]]
        assert "chess" in activity_ids
        assert "puzzle" in activity_ids
        print(f"✅ Mind games activities: {activity_ids}")


class TestSafetyAndContent:
    """Content safety and curation tests"""
    
    @pytest.fixture
    def auth_and_companion(self):
        """Get auth token and create companion"""
        email = f"safety_test_{uuid.uuid4().hex[:6]}@meai.com"
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        token = reg_response.json()["token"]
        
        comp_response = requests.post(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "name": "SafeBot",
                "personality": "protective",
                "age_mode": "child",
                "interests": ["math", "science"]
            }
        )
        companion_id = comp_response.json()["companion"]["id"]
        return token, companion_id
    
    def test_content_filter_safe(self, auth_and_companion):
        """Test content filter allows safe content"""
        token, _ = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/safety/filter",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "content": "Matematik öğrenmek istiyorum",
                "age_mode": "child"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["safe"] == True
        print("✅ Safe content allowed: 'Matematik öğrenmek istiyorum'")
    
    def test_content_filter_harmful(self, auth_and_companion):
        """Test content filter blocks harmful content"""
        token, _ = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/safety/filter",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "content": "violence and gore",
                "age_mode": "child"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["safe"] == False
        print("✅ Harmful content blocked: 'violence and gore'")
    
    def test_content_filter_epstein(self, auth_and_companion):
        """Test content filter blocks epstein-related content"""
        token, _ = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/safety/filter",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "content": "epstein files",
                "age_mode": "child"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["safe"] == False
        print("✅ Epstein content blocked")
    
    def test_get_safe_sources(self):
        """Test getting safe content sources"""
        response = requests.get(f"{BASE_URL}/api/content/safe-sources?age_mode=child")
        assert response.status_code == 200
        data = response.json()
        assert "youtube_channels" in data
        assert "categories" in data
        assert len(data["youtube_channels"]) > 0
        print(f"✅ Safe sources: {len(data['youtube_channels'])} YouTube channels")
    
    def test_content_curation(self, auth_and_companion):
        """Test content curation for companion"""
        token, companion_id = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/content/curate",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "companion_id": companion_id,
                "category": "education",
                "duration_minutes": 30
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "recommendations" in data
        assert data["age_appropriate"] == True
        print(f"✅ Content curation: {len(data['recommendations'])} recommendations")


class TestEducation:
    """Education features tests"""
    
    @pytest.fixture
    def auth_and_companion(self):
        """Get auth token and create companion"""
        email = f"edu_test_{uuid.uuid4().hex[:6]}@meai.com"
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": TEST_USER_PASSWORD,
            "name": TEST_USER_NAME
        })
        token = reg_response.json()["token"]
        
        comp_response = requests.post(f"{BASE_URL}/api/companions",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "name": "EduBot",
                "personality": "wise",
                "age_mode": "teen"
            }
        )
        companion_id = comp_response.json()["companion"]["id"]
        return token, companion_id
    
    def test_get_education_subjects(self):
        """Test getting education subjects by level"""
        response = requests.get(f"{BASE_URL}/api/education/subjects?level=ortaokul")
        assert response.status_code == 200
        data = response.json()
        assert "subjects" in data
        assert "Matematik" in data["subjects"]
        assert "Fen Bilimleri" in data["subjects"]
        print(f"✅ Education subjects (ortaokul): {data['subjects']}")
    
    def test_project_help(self, auth_and_companion):
        """Test project help endpoint"""
        token, companion_id = auth_and_companion
        
        response = requests.post(f"{BASE_URL}/api/education/project-help",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "companion_id": companion_id,
                "subject": "Matematik",
                "topic": "Denklemler",
                "level": "ortaokul"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 50
        print(f"✅ Project help response: {data['response'][:100]}...")


class TestPricing:
    """Pricing and plans tests"""
    
    def test_get_pricing(self):
        """Test getting pricing plans"""
        response = requests.get(f"{BASE_URL}/api/pricing")
        assert response.status_code == 200
        data = response.json()
        assert "plans" in data
        assert "age_modes" in data
        
        # Check plans
        assert "starter" in data["plans"]
        assert "premium" in data["plans"]
        assert "family" in data["plans"]
        assert "lifetime" in data["plans"]
        
        # Check starter plan is free
        assert data["plans"]["starter"]["price"] == 0.00
        
        # Check age modes
        assert "baby" in data["age_modes"]
        assert "child" in data["age_modes"]
        assert "teen" in data["age_modes"]
        assert "adult" in data["age_modes"]
        
        print(f"✅ Pricing plans: {list(data['plans'].keys())}")
        print(f"✅ Age modes: {list(data['age_modes'].keys())}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
