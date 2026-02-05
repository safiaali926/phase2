from main import app
from routes.auth import *
from dependencies import *
from db import *
import traceback

def test_imports():
    """Test all imports to see where the issue is"""
    try:
        print("Testing main app import...")
        assert app is not None
        print("✓ Main app imported successfully")

        print("Testing routes import...")
        from routes.auth import router as auth_router
        print("✓ Auth routes imported successfully")

        print("Testing dependencies import...")
        from dependencies import get_secret_key
        secret = get_secret_key()
        print("✓ Dependencies imported successfully")

        print("Testing database import...")
        from db import get_session
        print("✓ Database imported successfully")

        print("Testing models import...")
        from models import User, Task
        print("✓ Models imported successfully")

        print("\nAll imports successful!")

        # Test auth functions specifically
        print("\nTesting auth functions...")
        from routes.auth import get_password_hash, verify_password

        test_hash = get_password_hash("test123")
        print("✓ Password hashing works")

        is_valid = verify_password("test123", test_hash)
        print(f"✓ Password verification works: {is_valid}")

    except Exception as e:
        print(f"✗ Error: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    test_imports()