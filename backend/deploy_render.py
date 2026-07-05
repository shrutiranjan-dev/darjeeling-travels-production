import requests, json

API_KEY = "rnd_4aNa2VifhroK1wzaGpzDUYRqBQmt"
headers = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}

body = {
    "type": "web_service",
    "name": "darjeeling-travels-api",
    "ownerId": "tea-d95aq39kh4rs738a8kf0",
    "repo": "https://github.com/shrutiranjan-dev/darjeeling-travels-production",
    "autoDeploy": "yes",
    "branch": "main",
    "rootDir": "backend",
    "envVars": [
        {"key": "MONGO_URL", "value": "mongodb://localhost:27017"},
        {"key": "DB_NAME", "value": "darjeeling_travels"},
        {"key": "JWT_SECRET", "value": "darjeeling-production-secret-2026"},
        {"key": "CORS_ORIGINS", "value": "https://frontend-sage-pi-59.vercel.app"},
    ],
    "serviceDetails": {
        "runtime": "python",
        "plan": "free",
        "envSpecificDetails": {
            "buildCommand": "pip install -r requirements.txt",
            "startCommand": "uvicorn server:app --host 0.0.0.0 --port $PORT"
        },
    },
}

r = requests.post("https://api.render.com/v1/services", json=body, headers=headers)
print("Status:", r.status_code)
resp = r.json()
print(json.dumps(resp, indent=2)[:3000])
