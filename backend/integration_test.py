import requests
import json

# Test the frontend-backend integration
API_BASE_URL = "http://127.0.0.1:51234/api"

def test_full_integration():
    """Test the complete frontend-backend integration"""
    print("Testing full frontend-backend integration...")

    # Test 1: Signup a new user
    print("\n1. Testing user signup...")
    signup_data = {
        "email": "integration@test.com",
        "username": "integration_user",
        "password": "testpass123"
    }

    try:
        response = requests.post(f"{API_BASE_URL}/auth/signup", json=signup_data)
        print(f"Signup response status: {response.status_code}")

        if response.status_code == 200:
            signup_result = response.json()
            print(f"Signup successful: {signup_result.get('success', False)}")

            if signup_result.get('success'):
                token = signup_result.get('token')
                user = signup_result.get('user')
                print(f"Received token: {'Yes' if token else 'No'}")
                print(f"User created: {user.get('username', 'N/A') if user else 'N/A'}")

                # Test 2: Login with the same credentials
                print("\n2. Testing user login...")
                login_data = {
                    "email": "integration@test.com",
                    "password": "testpass123"
                }

                login_response = requests.post(f"{API_BASE_URL}/auth/login", json=login_data)
                print(f"Login response status: {login_response.status_code}")

                if login_response.status_code == 200:
                    login_result = login_response.json()
                    print(f"Login successful: {login_result.get('success', False)}")

                    if login_result.get('success'):
                        new_token = login_result.get('token')
                        print(f"Login token received: {'Yes' if new_token else 'No'}")

                        # Test 3: Access protected endpoint with token
                        print("\n3. Testing protected endpoint access...")
                        headers = {"Authorization": f"Bearer {new_token}"}
                        profile_response = requests.get(f"{API_BASE_URL}/profile", headers=headers)
                        print(f"Profile response status: {profile_response.status_code}")

                        if profile_response.status_code == 200:
                            profile_result = profile_response.json()
                            print(f"Profile access successful: {profile_result.get('success', False)}")

                            if profile_result.get('success'):
                                profile_user = profile_result.get('user')
                                print(f"Profile user: {profile_user.get('username', 'N/A') if profile_user else 'N/A'}")

                                # Test 4: Create a task
                                print("\n4. Testing task creation...")
                                task_data = {
                                    "title": "Integration test task",
                                    "description": "Task created during integration test",
                                    "completed": False
                                }

                                # Use the user ID from the profile to create a task
                                user_id = profile_user.get('id', '1')  # fallback to 1 if not found
                                task_response = requests.post(
                                    f"{API_BASE_URL}/{user_id}/tasks",
                                    json=task_data,
                                    headers=headers
                                )
                                print(f"Task creation status: {task_response.status_code}")

                                if task_response.status_code == 200:
                                    task_result = task_response.json()
                                    print(f"Task created successfully: {task_result.get('title', 'N/A')}")

                                    # Test 5: Get user's tasks
                                    print("\n5. Testing task listing...")
                                    tasks_response = requests.get(f"{API_BASE_URL}/tasks", headers=headers)
                                    print(f"Tasks response status: {tasks_response.status_code}")

                                    if tasks_response.status_code == 200:
                                        tasks_result = tasks_response.json()
                                        print(f"Retrieved {len(tasks_result) if isinstance(tasks_result, list) else 'N/A'} tasks")

                                        print("\n✅ All integration tests passed!")
                                        return True
                                    else:
                                        print("❌ Failed to retrieve tasks")
                                else:
                                    print("❌ Failed to create task")
                            else:
                                print("❌ Failed to access profile")
                        else:
                            print("❌ Failed to access profile endpoint")
                    else:
                        print("❌ Login failed")
                else:
                    print("❌ Login request failed")
            else:
                print("❌ Signup failed")
        else:
            print("❌ Signup request failed")
            print(f"Response: {response.text}")

    except Exception as e:
        print(f"❌ Error during integration test: {e}")
        import traceback
        traceback.print_exc()

    return False

if __name__ == "__main__":
    success = test_full_integration()
    if success:
        print("\n🎉 Integration test completed successfully!")
    else:
        print("\n💥 Integration test failed!")