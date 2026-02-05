import requests
import traceback

def test_with_detailed_errors():
    """Test with more detailed error handling"""
    print("Testing with detailed error reporting...")

    # First, let's make sure our test user exists by creating it directly
    print("Ensuring test user exists...")
    from db import engine
    from models import User
    from sqlmodel import Session
    from routes.auth import get_password_hash

    try:
        with Session(engine) as session:
            # Check if user already exists
            from sqlmodel import select
            existing_user = session.exec(select(User).where(User.email == "testuser@example.com")).first()

            if not existing_user:
                # Create the test user
                password_hash = get_password_hash("testpass123")
                new_user = User(
                    email="testuser@example.com",
                    username="testuser",
                    password_hash=password_hash
                )

                session.add(new_user)
                session.commit()
                session.refresh(new_user)
                print(f"Created test user with ID: {new_user.id}")
            else:
                print(f"Test user already exists with ID: {existing_user.id}")
    except Exception as e:
        print(f"Error setting up test user: {e}")
        traceback.print_exc()
        return False

    # Now test the login endpoint
    print("\nTesting login endpoint...")
    try:
        response = requests.post(
            "http://127.0.0.1:51234/api/auth/login",
            json={
                "email": "testuser@example.com",
                "password": "testpass123"
            },
            timeout=10
        )
        print(f"Login response status: {response.status_code}")
        print(f"Login response text: {response.text}")

        if response.status_code == 200:
            print("Login succeeded!")
            return True
        else:
            print("Login failed")
            return False

    except requests.exceptions.ConnectionError:
        print("Cannot connect to server")
        return False
    except Exception as e:
        print(f"Request error: {e}")
        traceback.print_exc()
        return False

if __name__ == "__main__":
    test_with_detailed_errors()