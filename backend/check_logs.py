import requests, json

API_KEY = "rnd_4aNa2VifhroK1wzaGpzDUYRqBQmt"
SERVICE_ID = "srv-d95avc0k1i2s73a03pl0"
headers = {"Authorization": f"Bearer {API_KEY}"}

# Get all deploys
r = requests.get(f"https://api.render.com/v1/services/{SERVICE_ID}/deploys?limit=5", headers=headers)
for item in r.json():
    d = item["deploy"]
    print(f"  {d['id']:40s} status={d['status']:20s} trigger={d.get('trigger',''):15s} msg={d['commit']['message'][:50]}")

# Get latest deploy full info
latest = r.json()[0]["deploy"]
r2 = requests.get(f"https://api.render.com/v1/services/{SERVICE_ID}/deploys/{latest['id']}", headers=headers)
info = r2.json()
print("\n=== LATEST DEPLOY FULL ===")
print(json.dumps(info, indent=2, default=str))
