from main import app
import uvicorn

if __name__ == "__main__":
    print("Starting backend server on http://127.0.0.1:51235 with debug logging")
    uvicorn.run(app, host="127.0.0.1", port=51235, log_level="debug", reload=False)