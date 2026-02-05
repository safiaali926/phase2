import requests
import json

# Test the frontend-backend integration
API_BASE_URL = "http://127.0.0.1:51234/api"

def test_simple_signup():
    """Test simple signup to see what error occurs"""
    print("Testing simple signup...")

    signup_data = {
        "email": "simple@test.com",
        "username": "simple_user",
        "password": "test123"
    }

    try:
        response = requests.post(f"{API_BASE_URL}/auth/signup", json=signup_data)
        print(f"Signup response status: {response.status_code}")
        print(f"Response content: {response.text}")

        # Also try with different password
        signup_data2 = {
            "email": "simple2@test.com",
            "username": "simple_user2",
            "password": "short123"
        }

        response2 = requests.post(f"{API_BASE_URL}/auth/signup", json=signup_data2)
        print(f"Signup2 response status: {response2.status_code}")
        print(f"Response2 content: {response2.text}")

    except Exception as e:
        print(f"Error during signup test: {e}")

if __name__ == "__main__":
    test_simple_signup()