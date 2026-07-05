from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, hashlib, hmac, json
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta
import jwt as pyjwt
import bcrypt
import razorpay

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'change-me')
RZP_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RZP_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')
IS_RZP_LIVE = RZP_ID.startswith('rzp_') and not RZP_ID.endswith('placeholder')
rzp_client = razorpay.Client(auth=(RZP_ID, RZP_SECRET)) if IS_RZP_LIVE else None

app = FastAPI(title="Darjeeling Premium Travel API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_pw(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def make_token(payload: dict) -> str:
    payload = {**payload, "exp": datetime.now(timezone.utc) + timedelta(days=30)}
    return pyjwt.encode(payload, JWT_SECRET, algorithm="HS256")


def decode_token(t: str) -> dict:
    return pyjwt.decode(t, JWT_SECRET, algorithms=["HS256"])


async def current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing token")
    try:
        data = decode_token(authorization.split(" ", 1)[1])
    except Exception:
        raise HTTPException(401, "Invalid token")
    u = await db.users.find_one({"id": data["uid"]}, {"_id": 0, "password": 0})
    if not u:
        raise HTTPException(401, "User not found")
    return u


# ------------------------ Models ------------------------
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Literal["tourist", "driver", "admin"] = "tourist"
    phone: Optional[str] = ""


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class DriverProfile(BaseModel):
    vehicle_type: str
    vehicle_model: str
    license_plate: str
    experience_years: int = 1
    languages: List[str] = ["English"]
    bio: str = ""


class BookingCreate(BaseModel):
    booking_type: str  # airport, sightseeing, hourly, oneway, roundtrip, multiday, package
    pickup: str
    drop: Optional[str] = ""
    date: str
    passengers: int = 2
    vehicle_type: str = "sedan"
    package_id: Optional[str] = None
    driver_id: Optional[str] = None
    notes: Optional[str] = ""
    price: int = 0  # in INR (rupees)


class ReviewCreate(BaseModel):
    target_type: Literal["driver", "package", "destination", "hotel"]
    target_id: str
    rating: int
    comment: str


class AIRequest(BaseModel):
    days: int = 3
    interests: List[str] = ["nature", "tea", "sunrise"]
    budget: str = "premium"
    travelers: int = 2


class PaymentOrderIn(BaseModel):
    booking_id: str
    amount: int  # in INR rupees


# ------------------------ Auth ------------------------
@api.post("/auth/register")
async def register(body: UserRegister):
    if await db.users.find_one({"email": body.email}):
        raise HTTPException(400, "Email already registered")
    uid = str(uuid.uuid4())
    doc = {
        "id": uid,
        "name": body.name,
        "email": body.email,
        "password": hash_pw(body.password),
        "role": body.role,
        "phone": body.phone,
        "created_at": now_iso(),
        "wallet_balance": 500,
        "verified": body.role != "driver",
        "avatar": f"https://api.dicebear.com/7.x/initials/svg?seed={body.name}",
    }
    await db.users.insert_one(doc)
    token = make_token({"uid": uid, "role": body.role})
    return {"token": token, "user": {k: v for k, v in doc.items() if k not in ("password", "_id")}}


@api.post("/auth/login")
async def login(body: UserLogin):
    u = await db.users.find_one({"email": body.email})
    if not u or not verify_pw(body.password, u["password"]):
        raise HTTPException(401, "Invalid credentials")
    token = make_token({"uid": u["id"], "role": u["role"]})
    u.pop("_id", None); u.pop("password", None)
    return {"token": token, "user": u}


@api.get("/auth/me")
async def me(user=Depends(current_user)):
    return user


# ------------------------ Content (Packages, Destinations, Vehicles, Hotels, Drivers) ------------------------
@api.get("/packages")
async def list_packages(category: Optional[str] = None):
    q = {"category": category} if category else {}
    return await db.packages.find(q, {"_id": 0}).to_list(200)


@api.get("/packages/{pid}")
async def get_package(pid: str):
    p = await db.packages.find_one({"id": pid}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Not found")
    return p


@api.get("/destinations")
async def list_destinations():
    return await db.destinations.find({}, {"_id": 0}).to_list(200)


@api.get("/destinations/{did}")
async def get_destination(did: str):
    d = await db.destinations.find_one({"id": did}, {"_id": 0})
    if not d:
        raise HTTPException(404, "Not found")
    return d


@api.get("/vehicles")
async def list_vehicles():
    return await db.vehicles.find({}, {"_id": 0}).to_list(200)


@api.get("/hotels")
async def list_hotels():
    return await db.hotels.find({}, {"_id": 0}).to_list(200)


@api.get("/drivers")
async def list_drivers():
    return await db.drivers.find({}, {"_id": 0}).to_list(200)


# ------------------------ Bookings ------------------------
@api.post("/bookings")
async def create_booking(body: BookingCreate, user=Depends(current_user)):
    bid = str(uuid.uuid4())
    doc = {
        "id": bid,
        "user_id": user["id"],
        "user_name": user["name"],
        "status": "pending",
        "payment_status": "unpaid",
        "created_at": now_iso(),
        **body.model_dump(),
    }
    await db.bookings.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.get("/bookings/mine")
async def my_bookings(user=Depends(current_user)):
    return await db.bookings.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)


@api.get("/bookings/driver")
async def driver_bookings(user=Depends(current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Drivers only")
    # Return unassigned + assigned to this driver
    docs = await db.bookings.find(
        {"$or": [{"driver_id": user["id"]}, {"driver_id": None}, {"driver_id": ""}]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(200)
    return docs


@api.post("/bookings/{bid}/accept")
async def accept_booking(bid: str, user=Depends(current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Drivers only")
    await db.bookings.update_one({"id": bid}, {"$set": {"driver_id": user["id"], "driver_name": user["name"], "status": "accepted"}})
    return {"ok": True}


@api.post("/bookings/{bid}/complete")
async def complete_booking(bid: str, user=Depends(current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Drivers only")
    await db.bookings.update_one({"id": bid}, {"$set": {"status": "completed"}})
    return {"ok": True}


@api.post("/bookings/{bid}/cancel")
async def cancel_booking(bid: str, user=Depends(current_user)):
    await db.bookings.update_one({"id": bid}, {"$set": {"status": "cancelled"}})
    return {"ok": True}


# ------------------------ Reviews ------------------------
@api.post("/reviews")
async def add_review(body: ReviewCreate, user=Depends(current_user)):
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "user_name": user["name"],
        "created_at": now_iso(),
        **body.model_dump(),
    }
    await db.reviews.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.get("/reviews")
async def list_reviews(target_type: Optional[str] = None, target_id: Optional[str] = None):
    q = {}
    if target_type: q["target_type"] = target_type
    if target_id: q["target_id"] = target_id
    return await db.reviews.find(q, {"_id": 0}).sort("created_at", -1).to_list(200)


# ------------------------ Payments (Razorpay) ------------------------
@api.post("/payments/order")
async def create_order(body: PaymentOrderIn, user=Depends(current_user)):
    amount_paise = body.amount * 100
    if rzp_client:
        order = rzp_client.order.create({"amount": amount_paise, "currency": "INR", "payment_capture": 1})
        oid = order["id"]
    else:
        oid = f"order_demo_{uuid.uuid4().hex[:12]}"
    await db.payments.insert_one({
        "id": str(uuid.uuid4()),
        "order_id": oid,
        "booking_id": body.booking_id,
        "amount": body.amount,
        "status": "created",
        "user_id": user["id"],
        "created_at": now_iso(),
        "demo": not IS_RZP_LIVE,
    })
    return {"order_id": oid, "amount": amount_paise, "currency": "INR", "key_id": RZP_ID, "demo": not IS_RZP_LIVE}


@api.post("/payments/verify")
async def verify_payment(body: dict, user=Depends(current_user)):
    order_id = body.get("razorpay_order_id") or body.get("order_id")
    booking_id = body.get("booking_id")
    payment_id = body.get("razorpay_payment_id", f"pay_demo_{uuid.uuid4().hex[:10]}")
    signature = body.get("razorpay_signature")
    ok = True
    if rzp_client and signature:
        try:
            rzp_client.utility.verify_payment_signature({
                "razorpay_order_id": order_id,
                "razorpay_payment_id": payment_id,
                "razorpay_signature": signature,
            })
        except Exception:
            ok = False
    if not ok:
        raise HTTPException(400, "Invalid signature")
    await db.payments.update_one({"order_id": order_id}, {"$set": {"status": "paid", "payment_id": payment_id}})
    if booking_id:
        await db.bookings.update_one({"id": booking_id}, {"$set": {"payment_status": "paid", "status": "confirmed"}})
    return {"ok": True, "payment_id": payment_id}


# ------------------------ AI Trip Planner (Claude Sonnet 4.5) ------------------------
@api.post("/ai/plan")
async def ai_plan(body: AIRequest):
    prompt = (
        f"Create a detailed {body.days}-day Darjeeling itinerary for {body.travelers} travelers. "
        f"Interests: {', '.join(body.interests)}. Budget tier: {body.budget}. "
        "Return STRICT JSON only with schema: {\"title\":str,\"summary\":str,\"days\":[{\"day\":int,\"theme\":str,\"morning\":str,\"afternoon\":str,\"evening\":str,\"stay\":str,\"tips\":str}],\"estimated_cost_inr\":int}. "
        "Include real Darjeeling places like Tiger Hill, Batasia Loop, Happy Valley Tea Estate, Peace Pagoda, Rock Garden, Mirik, Kalimpong, Sandakphu. No markdown, no code fences."
    )

    async def stream():
        try:
            from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=f"plan-{uuid.uuid4().hex[:8]}",
                system_message="You are a luxury Darjeeling travel curator. Return ONLY valid JSON.",
            ).with_model("anthropic", "claude-sonnet-4-5-20250929")
            async for ev in chat.stream_message(UserMessage(text=prompt)):
                if isinstance(ev, TextDelta):
                    yield ev.content
                elif isinstance(ev, StreamDone):
                    break
        except Exception as e:
            logger.error(f"AI error: {e}")
            yield json.dumps({"error": str(e)})

    return StreamingResponse(stream(), media_type="text/plain", headers={"X-Accel-Buffering": "no", "Cache-Control": "no-cache"})


# ------------------------ Admin ------------------------
@api.get("/admin/stats")
async def admin_stats(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admin only")
    users_count = await db.users.count_documents({})
    drivers_count = await db.users.count_documents({"role": "driver"})
    bookings_count = await db.bookings.count_documents({})
    completed = await db.bookings.count_documents({"status": "completed"})
    revenue_docs = await db.payments.find({"status": "paid"}, {"_id": 0}).to_list(1000)
    revenue = sum(d.get("amount", 0) for d in revenue_docs)
    recent = await db.bookings.find({}, {"_id": 0}).sort("created_at", -1).to_list(10)
    return {
        "users": users_count, "drivers": drivers_count, "bookings": bookings_count,
        "completed": completed, "revenue_inr": revenue, "recent_bookings": recent,
    }


@api.get("/admin/users")
async def admin_users(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admin only")
    return await db.users.find({}, {"_id": 0, "password": 0}).to_list(500)


@api.post("/admin/verify-driver/{uid}")
async def verify_driver(uid: str, user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admin only")
    await db.users.update_one({"id": uid}, {"$set": {"verified": True}})
    return {"ok": True}


# ------------------------ Weather (mock, live-feel) ------------------------
@api.get("/weather")
async def weather():
    return {
        "location": "Darjeeling", "temp_c": 12, "condition": "Partly cloudy",
        "high": 16, "low": 7, "humidity": 78, "wind_kmh": 8, "season": "Winter",
        "sunrise": "05:52", "sunset": "17:04",
        "forecast": [
            {"day": "Tomorrow", "high": 15, "low": 6, "cond": "Sunny"},
            {"day": "Wed", "high": 14, "low": 5, "cond": "Cloudy"},
            {"day": "Thu", "high": 13, "low": 4, "cond": "Mist"},
        ],
    }


# ------------------------ Seed ------------------------
@api.post("/seed")
async def seed():
    """Idempotent seed for demo content and demo users."""
    if await db.packages.count_documents({}) > 0:
        return {"ok": True, "message": "already seeded"}

    packages = [
        {"id": "pkg-tiger-hill", "title": "Tiger Hill Sunrise Experience", "category": "sunrise",
         "duration": "1 Day", "price_inr": 4500, "rating": 4.9, "reviews": 328,
         "image": "https://images.pexels.com/photos/103875/pexels-photo-103875.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "description": "Witness the first golden rays touch Kanchenjunga from Tiger Hill (2590m). Pre-dawn pickup, hot tea, and the moment mountains blush pink.",
         "includes": ["Pre-dawn pickup", "Tea & snacks", "Batasia Loop stop", "Ghoom Monastery"]},
        {"id": "pkg-tea-garden", "title": "Happy Valley Tea Estate Tour", "category": "tea",
         "duration": "Half Day", "price_inr": 3200, "rating": 4.8, "reviews": 214,
         "image": "https://images.pexels.com/photos/26764486/pexels-photo-26764486.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "description": "Walk between 150-year-old tea bushes. Learn plucking, taste First Flush, meet the artisans.",
         "includes": ["Guided walk", "Tea tasting", "Factory visit", "Souvenir tin"]},
        {"id": "pkg-toy-train", "title": "Heritage Toy Train Joyride", "category": "heritage",
         "duration": "2 Hours", "price_inr": 2800, "rating": 4.7, "reviews": 512,
         "image": "https://images.pexels.com/photos/31477804/pexels-photo-31477804.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "description": "UNESCO World Heritage steam ride from Darjeeling to Ghoom. Vintage carriages, whistles, and views.",
         "includes": ["1st class seat", "Ghoom museum", "Batasia Loop halt"]},
        {"id": "pkg-sandakphu", "title": "Sandakphu Trek Luxe Edition", "category": "adventure",
         "duration": "5 Days", "price_inr": 34500, "rating": 4.9, "reviews": 89,
         "image": "https://images.pexels.com/photos/18066615/pexels-photo-18066615.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "description": "See Everest, Kanchenjunga, Lhotse and Makalu in one frame. Guided trek with boutique lodges.",
         "includes": ["Certified guide", "All meals", "Cozy lodges", "Permits"]},
        {"id": "pkg-honeymoon", "title": "Kanchenjunga Honeymoon Escape", "category": "luxury",
         "duration": "4 Days", "price_inr": 58000, "rating": 5.0, "reviews": 61,
         "image": "https://images.pexels.com/photos/18943817/pexels-photo-18943817.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "description": "Suite with mountain views, private tea sommelier, sunrise picnic, and helicopter option.",
         "includes": ["Luxury suite", "Candlelit dinner", "Spa", "Private car"]},
        {"id": "pkg-mirik", "title": "Mirik Lake Day Trip", "category": "family",
         "duration": "1 Day", "price_inr": 3800, "rating": 4.6, "reviews": 178,
         "image": "https://images.pexels.com/photos/9920226/pexels-photo-9920226.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "description": "Paddle across Sumendu Lake, wander pine forests, and taste orange orchards.",
         "includes": ["Boat ride", "Lunch", "Orange orchard visit"]},
    ]

    destinations = [
        {"id": "dst-tiger-hill", "name": "Tiger Hill", "region": "Darjeeling",
         "image": "https://images.pexels.com/photos/103875/pexels-photo-103875.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "best_time": "Oct - Mar", "entry_fee_inr": 40,
         "description": "At 2590m, the summit offers the most iconic Kanchenjunga sunrise on earth."},
        {"id": "dst-batasia", "name": "Batasia Loop", "region": "Ghoom",
         "image": "https://images.pexels.com/photos/31477804/pexels-photo-31477804.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "best_time": "All year", "entry_fee_inr": 20,
         "description": "A spiral railway loop with a war memorial garden and panoramic Himalayan views."},
        {"id": "dst-peace-pagoda", "name": "Japanese Peace Pagoda", "region": "Darjeeling",
         "image": "https://images.pexels.com/photos/18943817/pexels-photo-18943817.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "best_time": "All year", "entry_fee_inr": 0,
         "description": "A white pagoda of tranquility overlooking the town, hand-built by Buddhist monks."},
        {"id": "dst-happy-valley", "name": "Happy Valley Tea Estate", "region": "Darjeeling",
         "image": "https://images.pexels.com/photos/26764486/pexels-photo-26764486.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "best_time": "Mar - May", "entry_fee_inr": 100,
         "description": "One of the oldest tea gardens (est. 1854), famous for its First Flush Darjeeling."},
        {"id": "dst-mirik", "name": "Mirik", "region": "Kurseong",
         "image": "https://images.pexels.com/photos/9920226/pexels-photo-9920226.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "best_time": "Sep - Jun", "entry_fee_inr": 0,
         "description": "Serene lake town encircled by pines, tea gardens and orange orchards."},
        {"id": "dst-sandakphu", "name": "Sandakphu", "region": "Singalila",
         "image": "https://images.pexels.com/photos/18066615/pexels-photo-18066615.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "best_time": "Oct - Nov", "entry_fee_inr": 200,
         "description": "The 'sleeping Buddha' vantage - see four of the five tallest peaks in one frame."},
    ]

    vehicles = [
        {"id": "veh-hatch", "type": "Hatchback", "name": "Maruti WagonR",
         "image": "https://images.pexels.com/photos/9920226/pexels-photo-9920226.jpeg",
         "price_per_day_inr": 2200, "capacity": 4, "luggage": 2, "ac": True, "fuel": "Petrol", "rating": 4.5},
        {"id": "veh-sedan", "type": "Sedan", "name": "Toyota Etios",
         "image": "https://images.pexels.com/photos/9920226/pexels-photo-9920226.jpeg",
         "price_per_day_inr": 2800, "capacity": 4, "luggage": 3, "ac": True, "fuel": "Diesel", "rating": 4.6},
        {"id": "veh-suv", "type": "SUV", "name": "Mahindra Scorpio",
         "image": "https://images.pexels.com/photos/18066615/pexels-photo-18066615.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "price_per_day_inr": 4200, "capacity": 7, "luggage": 5, "ac": True, "fuel": "Diesel", "rating": 4.8},
        {"id": "veh-lux", "type": "Luxury SUV", "name": "Toyota Fortuner",
         "image": "https://images.pexels.com/photos/18066615/pexels-photo-18066615.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "price_per_day_inr": 7500, "capacity": 7, "luggage": 6, "ac": True, "fuel": "Diesel", "rating": 4.9},
        {"id": "veh-tt", "type": "Tempo Traveller", "name": "Force Traveller",
         "image": "https://images.pexels.com/photos/9920226/pexels-photo-9920226.jpeg",
         "price_per_day_inr": 6500, "capacity": 12, "luggage": 10, "ac": True, "fuel": "Diesel", "rating": 4.7},
        {"id": "veh-ev", "type": "Electric Vehicle", "name": "Tata Nexon EV",
         "image": "https://images.pexels.com/photos/9920226/pexels-photo-9920226.jpeg",
         "price_per_day_inr": 3800, "capacity": 5, "luggage": 3, "ac": True, "fuel": "Electric", "rating": 4.7},
    ]

    hotels = [
        {"id": "htl-mayfair", "name": "Mayfair Heritage", "stars": 5,
         "image": "https://images.pexels.com/photos/26764486/pexels-photo-26764486.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "price_inr": 12500, "rating": 4.8, "location": "The Mall"},
        {"id": "htl-glenburn", "name": "Glenburn Tea Estate Bungalow", "stars": 5,
         "image": "https://images.pexels.com/photos/103875/pexels-photo-103875.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "price_inr": 24000, "rating": 4.9, "location": "Glenburn Estate"},
        {"id": "htl-elgin", "name": "The Elgin", "stars": 5,
         "image": "https://images.pexels.com/photos/18943817/pexels-photo-18943817.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
         "price_inr": 9800, "rating": 4.7, "location": "H.D. Lama Rd"},
    ]

    drivers_showcase = [
        {"id": "drv-anand", "name": "Anand Chettri", "rating": 4.9, "trips": 1240, "languages": ["English", "Nepali", "Hindi"],
         "image": "https://images.pexels.com/photos/11731247/pexels-photo-11731247.jpeg", "verified": True,
         "vehicle": "Mahindra Scorpio"},
        {"id": "drv-pemba", "name": "Pemba Sherpa", "rating": 4.8, "trips": 980, "languages": ["English", "Bengali"],
         "image": "https://images.pexels.com/photos/11731247/pexels-photo-11731247.jpeg", "verified": True,
         "vehicle": "Toyota Fortuner"},
        {"id": "drv-tenzin", "name": "Tenzin Lama", "rating": 5.0, "trips": 1520, "languages": ["English", "Hindi", "Tibetan"],
         "image": "https://images.pexels.com/photos/11731247/pexels-photo-11731247.jpeg", "verified": True,
         "vehicle": "Toyota Etios"},
    ]

    await db.packages.insert_many(packages)
    await db.destinations.insert_many(destinations)
    await db.vehicles.insert_many(vehicles)
    await db.hotels.insert_many(hotels)
    await db.drivers.insert_many(drivers_showcase)

    # Demo accounts
    demo_users = [
        {"id": str(uuid.uuid4()), "name": "Aditi Sharma", "email": "tourist@demo.com",
         "password": hash_pw("password123"), "role": "tourist", "phone": "+919876543210",
         "created_at": now_iso(), "wallet_balance": 500, "verified": True,
         "avatar": "https://api.dicebear.com/7.x/initials/svg?seed=Aditi"},
        {"id": str(uuid.uuid4()), "name": "Anand Chettri", "email": "driver@demo.com",
         "password": hash_pw("password123"), "role": "driver", "phone": "+919812345678",
         "created_at": now_iso(), "wallet_balance": 0, "verified": True,
         "avatar": "https://api.dicebear.com/7.x/initials/svg?seed=Anand",
         "vehicle_type": "SUV", "vehicle_model": "Mahindra Scorpio", "license_plate": "WB76 1234"},
        {"id": str(uuid.uuid4()), "name": "Admin", "email": "admin@demo.com",
         "password": hash_pw("password123"), "role": "admin", "phone": "",
         "created_at": now_iso(), "wallet_balance": 0, "verified": True,
         "avatar": "https://api.dicebear.com/7.x/initials/svg?seed=Admin"},
    ]
    await db.users.insert_many(demo_users)
    return {"ok": True, "seeded": True}


@api.get("/")
async def root():
    return {"message": "Darjeeling Premium Travel API", "razorpay_live": IS_RZP_LIVE}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _on_start():
    try:
        await seed()
    except Exception as e:
        logger.error(f"seed error: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
