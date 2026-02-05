from main import app
import uvicorn

if __name__ == "__main__":
    print("Starting backend server on http://127.0.0.1:8080")
    uvicorn.run(app, host="127.0.0.1", port=8080, log_level="info", reload=False)