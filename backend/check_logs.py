import requests

API_KEY = "rnd_4aNa2VifhroK1wzaGpzDUYRqBQmt"
SERVICE_ID = "srv-d95avc0k1i2s73a03pl0"
headers = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}

# PUT replaces ALL env vars, so set them all at once
body = [
    {"key": "MONGO_URL", "value": "mongodb+srv://shrutiranjanmaji35_db_user:ziIig67B9NqEQoUs@cluster0.5scg7dd.mongodb.net/?appName=Cluster0"},
    {"key": "DB_NAME", "value": "darjeeling_travels"},
    {"key": "JWT_SECRET", "value": "darjeeling-production-secret-2026"},
    {"key": "CORS_ORIGINS", "value": "https://frontend-sage-pi-59.vercel.app"},
]

r = requests.put(f"https://api.render.com/v1/services/{SERVICE_ID}/env-vars", json=body, headers=headers)
print("Status:", r.status_code)
for item in r.json():
    print(f"  {item['envVar']['key']}: {item['envVar']['value'][:30]}...")
