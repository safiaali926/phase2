import requests
import json

# Test the authentication endpoints
BASE_URL = "http://localhost:8000/api"

def test_signup():
    """Test the signup endpoint"""
    signup_url = f"{BASE_URL}/auth/signup"

    signup_data = {
        "email": "testuser@example.com",
        "username": "testuser",
        "password": "securepassword123"
    }

    try:
        response = requests.post(signup_url, json=signup_data)
        print(f"Signup Status Code: {response.status_code}")
        print(f"Signup Response: {response.json()}")
        return response
    except Exception as e:
        print(f"Error during signup: {e}")
        return None

def test_login():
    """Test the login endpoint"""
    login_url = f"{BASE_URL}/auth/login"

    login_data = {
        "email": "testuser@example.com",
        "password": "securepassword123"
    }

    try:
        response = requests.post(login_url, json=login_data)
        print(f"Login Status Code: {response.status_code}")
        print(f"Login Response: {response.json()}")
        return response
    except Exception as e:
        print(f"Error during login: {e}")
        return None

if __name__ == "__main__":
    print("Testing authentication endpoints...")

    # Test signup
    print("\n--- Testing Signup ---")
    signup_response = test_signup()

    # Test login
    print("\n--- Testing Login ---")
    login_response = test_login()

    print("\nTests completed!")