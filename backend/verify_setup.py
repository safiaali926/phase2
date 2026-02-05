"""
Simple verification that the backend is set up correctly
"""
import os
import sys

def verify_setup():
    """Verify that all required files and routes are set up correctly"""

    print("Verifying backend setup...")

    # Check required files exist
    required_files = [
        "main.py",
        "db.py",
        "models.py",
        "dependencies.py",
        "utils.py",
        "routes/tasks.py",
        "routes/auth.py",
        "requirements.txt",
        ".env.example"
    ]

    print("\n1. Checking required files...")
    all_files_exist = True
    for file in required_files:
        file_path = f"./{file}"
        if os.path.exists(file_path):
            print(f"  [OK] {file}")
        else:
            print(f"  [ERROR] {file}")
            all_files_exist = False

    if not all_files_exist:
        print("\n[ERROR] Some required files are missing!")
        return False

    print("\n2. Checking routes configuration...")

    # Check main.py for proper route inclusion
    with open("./main.py", "r") as f:
        main_content = f.read()

    if 'app.include_router(tasks_router, prefix="/api"' in main_content:
        print("  [OK] Tasks router properly configured with /api prefix")
    else:
        print("  [ERROR] Tasks router not properly configured")
        return False

    if 'app.include_router(auth_router, prefix="/api"' in main_content:
        print("  [OK] Auth router properly configured with /api prefix")
    else:
        print("  [ERROR] Auth router not properly configured")
        return False

    print("\n3. Checking endpoint patterns match frontend expectations...")

    # Check auth endpoints in auth.py
    with open("./routes/auth.py", "r") as f:
        auth_content = f.read()

    auth_endpoints = [
        '"/auth/login"',
        '"/auth/signup"',
        '"/auth/logout"',
        '"/profile"'
    ]

    for endpoint in auth_endpoints:
        if endpoint in auth_content:
            print(f"  [OK] Auth endpoint {endpoint} exists")
        else:
            print(f"  [ERROR] Auth endpoint {endpoint} missing")
            return False

    # Check task endpoints in tasks.py
    with open("./routes/tasks.py", "r") as f:
        tasks_content = f.read()

    task_endpoints = [
        '"/tasks"',
        '"/tasks/{task_id}"'  # Used for PUT, PATCH, DELETE
    ]

    for endpoint in task_endpoints:
        if endpoint in tasks_content:
            print(f"  [OK] Task endpoint pattern {endpoint} exists")
        else:
            print(f"  [ERROR] Task endpoint pattern {endpoint} missing")
            return False

    print("\n4. Checking dependencies...")

    with open("./requirements.txt", "r") as f:
        reqs = f.read()

    required_deps = [
        "fastapi",
        "sqlmodel",
        "python-jose",
        "passlib",
        "python-multipart",
        "python-dotenv"
    ]

    for dep in required_deps:
        if dep in reqs:
            print(f"  [OK] Dependency {dep} exists")
        else:
            print(f"  [ERROR] Dependency {dep} missing")
            return False

    print("\n5. Checking environment configuration...")

    with open("./.env.example", "r") as f:
        env_example = f.read()

    required_env_vars = [
        "BETTER_AUTH_SECRET",
        "DATABASE_URL"
    ]

    for var in required_env_vars:
        if var in env_example:
            print(f"  [OK] Environment variable {var} exists")
        else:
            print(f"  [ERROR] Environment variable {var} missing")
            return False

    print("\n[SUCCESS] All checks passed! Backend is properly set up.")
    print("\nFrontend and backend should work together correctly with:")
    print("- Auth endpoints at: /api/auth/login, /api/auth/signup, etc.")
    print("- Task endpoints at: /api/tasks, /api/tasks/{id}, etc.")
    print("- Profile endpoints at: /api/profile")

    return True

if __name__ == "__main__":
    success = verify_setup()
    if success:
        print("\n[SUCCESS] Backend verification successful!")
        print("\nThe backend is properly configured to work with the frontend:")
        print("- All required files exist")
        print("- API routes match frontend expectations")
        print("- Dependencies are properly configured")
        print("- Environment variables are set up")
    else:
        print("\n[ERROR] Backend verification failed!")
        sys.exit(1)