import requests
import sys
import json
from datetime import datetime

class MEAIAPITester:
    def __init__(self, base_url="https://advanced-home-ai.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.companion_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=timeout)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_auth_register(self):
        """Test user registration"""
        test_user_data = {
            "name": "Test User",
            "email": "test@meai.com",
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and response.get('token'):
            self.token = response['token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   ✅ Token obtained: {self.token[:20]}...")
            print(f"   ✅ User ID: {self.user_id}")
        
        return success

    def test_auth_login(self):
        """Test user login"""
        login_data = {
            "email": "test@meai.com",
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and response.get('token'):
            self.token = response['token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   ✅ Login successful, token: {self.token[:20]}...")
        
        return success

    def test_auth_me(self):
        """Test get current user"""
        if not self.token:
            print("❌ No token available for auth/me test")
            return False
            
        return self.run_test("Get Current User", "GET", "auth/me", 200)

    def test_pricing_endpoint(self):
        """Test pricing plans endpoint"""
        return self.run_test("Get Pricing Plans", "GET", "pricing", 200)

    def test_create_companion(self):
        """Test creating AI companion"""
        if not self.token:
            print("❌ No token available for companion creation")
            return False
            
        companion_data = {
            "name": "Luna",
            "personality": "friendly",
            "age_mode": "child",
            "traits": ["helpful", "creative"]
        }
        
        success, response = self.run_test(
            "Create AI Companion",
            "POST",
            "companions",
            200,
            data=companion_data
        )
        
        if success and response.get('companion'):
            self.companion_id = response['companion']['id']
            print(f"   ✅ Companion created with ID: {self.companion_id}")
            print(f"   ✅ Passport ID: {response['companion'].get('passport_id')}")
        elif not success:
            # If creation fails, try to get existing companions
            print("   ⚠️ Companion creation failed, checking existing companions...")
            existing_success, existing_response = self.run_test(
                "Get Existing Companions",
                "GET", 
                "companions",
                200
            )
            if existing_success and existing_response.get('companions'):
                companions = existing_response['companions']
                if companions:
                    self.companion_id = companions[0]['id']
                    print(f"   ✅ Using existing companion ID: {self.companion_id}")
                    return True
        
        return success

    def test_get_companions(self):
        """Test getting user's companions"""
        if not self.token:
            print("❌ No token available for get companions")
            return False
            
        return self.run_test("Get User Companions", "GET", "companions", 200)

    def test_get_companion_by_id(self):
        """Test getting specific companion"""
        if not self.token or not self.companion_id:
            print("❌ No token or companion ID available")
            return False
            
        return self.run_test(
            "Get Companion by ID",
            "GET",
            f"companions/{self.companion_id}",
            200
        )

    def test_chat_with_companion(self):
        """Test chatting with AI companion"""
        if not self.token or not self.companion_id:
            print("❌ No token or companion ID available for chat")
            return False
            
        chat_data = {
            "companion_id": self.companion_id,
            "message": "Merhaba Luna! Nasılsın?"
        }
        
        success, response = self.run_test(
            "Chat with AI Companion",
            "POST",
            "chat",
            200,
            data=chat_data,
            timeout=60  # AI responses can take longer
        )
        
        if success:
            print(f"   ✅ AI Response: {response.get('response', '')[:100]}...")
        
        return success

    def test_chat_history(self):
        """Test getting chat history"""
        if not self.token or not self.companion_id:
            print("❌ No token or companion ID available for chat history")
            return False
            
        return self.run_test(
            "Get Chat History",
            "GET",
            f"chat/history/{self.companion_id}",
            200
        )

    def test_tts_functionality(self):
        """Test text-to-speech"""
        if not self.token:
            print("❌ No token available for TTS")
            return False
            
        # TTS expects query parameter, not JSON body
        return self.run_test(
            "Text-to-Speech",
            "POST",
            "tts?text=Merhaba, ben MEAI AI arkadaşınım!",
            200,
            timeout=60
        )

    def test_feature_endpoints(self):
        """Test various feature endpoints"""
        if not self.token:
            print("❌ No token available for feature tests")
            return False
            
        features = [
            ("Sleep Tracker", "features/sleep-tracker"),
            ("Homework Help", "features/homework-help"),
            ("AR Games", "features/ar-games"),
            ("Shopping Assistant", "features/shopping-assistant"),
            ("Safety Report", "features/safety-report")
        ]
        
        success_count = 0
        for name, endpoint in features:
            success, _ = self.run_test(f"Feature: {name}", "GET", endpoint, 200)
            if success:
                success_count += 1
        
        return success_count == len(features)

    def test_delete_companion(self):
        """Test deleting companion (cleanup)"""
        if not self.token or not self.companion_id:
            print("❌ No token or companion ID available for deletion")
            return False
            
        return self.run_test(
            "Delete AI Companion",
            "DELETE",
            f"companions/{self.companion_id}",
            200
        )

def main():
    print("🚀 Starting MEAI - Hayat Hayal Zeka Arkadaşı API Tests")
    print("=" * 60)
    
    # Setup
    tester = MEAIAPITester()
    
    # Run all tests in order
    test_results = {}
    
    print("\n📡 Testing Core API...")
    test_results['root'] = tester.test_root_endpoint()
    
    print("\n🔐 Testing Authentication...")
    # Try login first (user might already exist)
    login_success = tester.test_auth_login()
    if not login_success:
        # If login fails, try registration
        test_results['auth_register'] = tester.test_auth_register()
    else:
        test_results['auth_login'] = login_success
    
    test_results['auth_me'] = tester.test_auth_me()
    
    print("\n💰 Testing Pricing...")
    test_results['pricing'] = tester.test_pricing_endpoint()
    
    print("\n🤖 Testing AI Companions...")
    test_results['create_companion'] = tester.test_create_companion()
    test_results['get_companions'] = tester.test_get_companions()
    test_results['get_companion_by_id'] = tester.test_get_companion_by_id()
    
    print("\n💬 Testing Chat Functionality...")
    test_results['chat'] = tester.test_chat_with_companion()
    test_results['chat_history'] = tester.test_chat_history()
    
    print("\n🎤 Testing Text-to-Speech...")
    test_results['tts'] = tester.test_tts_functionality()
    
    print("\n🎯 Testing Feature Endpoints...")
    test_results['features'] = tester.test_feature_endpoints()
    
    print("\n🗑️ Testing Cleanup...")
    test_results['delete_companion'] = tester.test_delete_companion()
    
    # Print results
    print("\n" + "=" * 60)
    print("📊 MEAI API TEST RESULTS SUMMARY")
    print("=" * 60)
    
    for category, success in test_results.items():
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{category.upper():25} {status}")
    
    print(f"\nTotal Tests: {tester.tests_run}")
    print(f"Passed: {tester.tests_passed}")
    print(f"Failed: {tester.tests_run - tester.tests_passed}")
    success_rate = (tester.tests_passed/tester.tests_run)*100 if tester.tests_run > 0 else 0
    print(f"Success Rate: {success_rate:.1f}%")
    
    # Return appropriate exit code
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())