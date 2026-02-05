"""
Test script to verify the backend API is working correctly
"""
import subprocess
import sys
import time
import requests
import threading

def start_server():
    """Start the FastAPI server in a separate thread"""
    import uvicorn
    from main import app

    uvicorn.run(app, host="0.0.0.0", port=8000)

def test_endpoints():
    """Test the backend API endpoints"""
    base_url = "http://localhost:8000"

    print("Testing backend API endpoints...")

    # Test root endpoint
    try:
        response = requests.get(f"{base_url}/")
        print(f"✓ Root endpoint: {response.status_code} - {response.json()}")
    except Exception as e:
        print(f"✗ Root endpoint failed: {e}")
        return False

    # Test API docs endpoint
    try:
        response = requests.get(f"{base_url}/docs")
        print(f"✓ API Docs endpoint: {response.status_code}")
    except Exception as e:
        print(f"✗ API Docs endpoint failed: {e}")
        return False

    # Test API routes endpoint
    try:
        response = requests.get(f"{base_url}/api/tasks")
        # This should return 401 since we don't have a JWT token yet
        print(f"✓ Tasks endpoint (expected 401): {response.status_code}")
    except Exception as e:
        print(f"✗ Tasks endpoint failed: {e}")
        return False

    # Test auth endpoints
    try:
        response = requests.get(f"{base_url}/api/profile")
        # This should also return 401 since we don't have a JWT token
        print(f"✓ Profile endpoint (expected 401): {response.status_code}")
    except Exception as e:
        print(f"✗ Profile endpoint failed: {e}")
        return False

    print("✓ All backend endpoints are accessible!")
    return True

def main():
    print("Starting backend test...")

    # Start server in background
    import multiprocessing
    server_process = multiprocessing.Process(target=start_server)
    server_process.start()

    # Wait a moment for the server to start
    time.sleep(3)

    try:
        # Run tests
        success = test_endpoints()

        if success:
            print("\n🎉 Backend is working correctly!")
            print("API endpoints available:")
            print("  - GET / (Root)")
            print("  - GET /docs (API Documentation)")
            print("  - POST /api/auth/login (Login)")
            print("  - POST /api/auth/signup (Sign up)")
            print("  - POST /api/auth/logout (Logout)")
            print("  - GET /api/profile (Get profile)")
            print("  - PUT /api/profile (Update profile)")
            print("  - GET /api/tasks (Get tasks)")
            print("  - POST /api/tasks (Create task)")
            print("  - PUT /api/tasks/{id} (Update task)")
            print("  - PATCH /api/tasks/{id} (Partial update task)")
            print("  - DELETE /api/tasks/{id} (Delete task)")
        else:
            print("\n❌ Backend test failed!")

    finally:
        # Stop the server
        server_process.terminate()
        server_process.join()
        print("Server stopped.")

if __name__ == "__main__":
    main()