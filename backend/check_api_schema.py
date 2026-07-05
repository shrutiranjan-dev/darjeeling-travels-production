import requests, json

r = requests.get("https://api-docs.render.com/v1.0/openapi/render-public-api-1.json")
spec = r.json()
post_svc = spec["paths"]["/services"]["post"]
body_schema = post_svc["requestBody"]["content"]["application/json"]["schema"]

schema_name = "nativeEnvironmentDetailsPOST"
schema = spec["components"]["schemas"][schema_name]
print("Schema:", schema_name)
print(json.dumps(schema, indent=2)[:6000])
