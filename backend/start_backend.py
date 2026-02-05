from main import app
import uvicorn

if __name__ == "__main__":
    print("Starting backend server on http://127.0.0.1:51234")
    uvicorn.run(app, host="127.0.0.1", port=51234, log_level="info")