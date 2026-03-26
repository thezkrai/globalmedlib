import requests
import sys
import json
from datetime import datetime

class JarvisAPITester:
    def __init__(self, base_url="https://advanced-home-ai.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.session_id = f"test-session-{datetime.now().strftime('%Y%m%d-%H%M%S')}"

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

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

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Create status check
        success, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data={"client_name": "test_client"}
        )
        
        if success:
            # Get status checks
            self.run_test("Get Status Checks", "GET", "status", 200)
        
        return success

    def test_chat_functionality(self):
        """Test chat endpoints"""
        # Test chat with Turkish AI personality
        success, response = self.run_test(
            "Chat with Me AI (Turkish)",
            "POST",
            "chat",
            200,
            data={
                "session_id": self.session_id,
                "message": "Merhaba Me! Fenerbahçe nasıl?"
            },
            timeout=60  # AI responses can take longer
        )
        
        if success:
            # Test chat history
            self.run_test(
                "Get Chat History",
                "GET",
                f"chat/history/{self.session_id}",
                200
            )
            
            # Test clear chat history
            self.run_test(
                "Clear Chat History",
                "DELETE",
                f"chat/history/{self.session_id}",
                200
            )
        
        return success

    def test_smart_home_devices(self):
        """Test smart home device endpoints"""
        # Get devices
        success, response = self.run_test(
            "Get Smart Home Devices",
            "GET",
            "smarthome/devices",
            200
        )
        
        if success and response.get('devices'):
            device_id = response['devices'][0]['id']
            # Test device toggle
            self.run_test(
                "Toggle Smart Home Device",
                "PUT",
                f"smarthome/devices/{device_id}?status=true",
                200
            )
            
            # Test device value change
            self.run_test(
                "Update Device Value",
                "PUT",
                f"smarthome/devices/{device_id}?value=75",
                200
            )
        
        return success

    def test_health_monitoring(self):
        """Test health monitoring endpoints"""
        user_id = "test-user-1"
        
        # Get health data
        success, response = self.run_test(
            "Get Health Data",
            "GET",
            f"health/data/{user_id}",
            200
        )
        
        if success:
            # Test health alerts
            self.run_test(
                "Check Health Alerts",
                "GET",
                f"health/alert/{user_id}",
                200
            )
            
            # Add health data
            self.run_test(
                "Add Health Data",
                "POST",
                "health/data",
                200,
                data={
                    "user_id": user_id,
                    "heart_rate": 75,
                    "blood_pressure_sys": 120,
                    "blood_pressure_dia": 80,
                    "temperature": 36.5,
                    "oxygen_level": 98
                }
            )
        
        return success

    def test_fenerbahce_integration(self):
        """Test Fenerbahce integration endpoints"""
        # Get matches
        success1, _ = self.run_test(
            "Get Fenerbahce Matches",
            "GET",
            "fenerbahce/matches",
            200
        )
        
        # Get news
        success2, _ = self.run_test(
            "Get Fenerbahce News",
            "GET",
            "fenerbahce/news",
            200
        )
        
        # Get stats
        success3, _ = self.run_test(
            "Get Fenerbahce Stats",
            "GET",
            "fenerbahce/stats",
            200
        )
        
        return success1 and success2 and success3

    def test_weather_api(self):
        """Test weather API"""
        return self.run_test(
            "Get Weather Data",
            "GET",
            "weather",
            200
        )

    def test_calendar_functionality(self):
        """Test calendar endpoints"""
        # Get events
        success, response = self.run_test(
            "Get Calendar Events",
            "GET",
            "calendar/events",
            200
        )
        
        if success:
            # Create event
            self.run_test(
                "Create Calendar Event",
                "POST",
                "calendar/events",
                200,
                data={
                    "title": "Test Event",
                    "date": "2026-01-30",
                    "time": "15:00",
                    "type": "test"
                }
            )
        
        return success

    def test_notifications(self):
        """Test notifications endpoints"""
        # Get notifications
        success, response = self.run_test(
            "Get Notifications",
            "GET",
            "notifications",
            200
        )
        
        if success:
            # Create notification
            create_success, create_response = self.run_test(
                "Create Notification",
                "POST",
                "notifications",
                200,
                data={
                    "title": "Test Notification",
                    "message": "This is a test notification",
                    "type": "info"
                }
            )
            
            if create_success and create_response.get('notification'):
                notification_id = create_response['notification']['id']
                # Mark as read
                self.run_test(
                    "Mark Notification Read",
                    "PUT",
                    f"notifications/{notification_id}/read",
                    200
                )
        
        return success

    def test_voice_functionality(self):
        """Test TTS functionality (STT requires file upload)"""
        # Test TTS base64
        return self.run_test(
            "Text-to-Speech Base64",
            "POST",
            "tts/base64",
            200,
            data={
                "text": "Merhaba, ben Me AI asistanınızım!",
                "voice": "nova"
            },
            timeout=60
        )

def main():
    print("🚀 Starting JARVIS AI Assistant API Tests")
    print("=" * 50)
    
    # Setup
    tester = JarvisAPITester()
    
    # Run all tests
    test_results = {}
    
    print("\n📡 Testing Core API...")
    test_results['root'] = tester.test_root_endpoint()
    test_results['status'] = tester.test_status_endpoints()
    
    print("\n🤖 Testing AI Chat...")
    test_results['chat'] = tester.test_chat_functionality()
    
    print("\n🏠 Testing Smart Home...")
    test_results['smart_home'] = tester.test_smart_home_devices()
    
    print("\n❤️ Testing Health Monitoring...")
    test_results['health'] = tester.test_health_monitoring()
    
    print("\n⚽ Testing Fenerbahce Integration...")
    test_results['fenerbahce'] = tester.test_fenerbahce_integration()
    
    print("\n🌤️ Testing Weather API...")
    test_results['weather'] = tester.test_weather_api()
    
    print("\n📅 Testing Calendar...")
    test_results['calendar'] = tester.test_calendar_functionality()
    
    print("\n🔔 Testing Notifications...")
    test_results['notifications'] = tester.test_notifications()
    
    print("\n🎤 Testing Voice (TTS)...")
    test_results['voice'] = tester.test_voice_functionality()
    
    # Print results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 50)
    
    for category, success in test_results.items():
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{category.upper():20} {status}")
    
    print(f"\nTotal Tests: {tester.tests_run}")
    print(f"Passed: {tester.tests_passed}")
    print(f"Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    # Return appropriate exit code
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())