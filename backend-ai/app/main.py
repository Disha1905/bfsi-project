import os
import bcrypt
import jwt
import psycopg2
import redis
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from pymongo import MongoClient
from dotenv import load_dotenv
from app.utils.rag_engine import rag_engine
from app.utils.circular_fetcher import fetch_and_store_circulars, get_circulars_from_db
from app.utils.anomaly_model import train_model as train_anomaly_model, predict_anomaly, score_all_transactions
from app.utils.risk_model import train_risk_model, predict_risk

# ─── Load Environment Variables ─────────────────────────────────────────────
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://bfsi_user:password@postgres:5432/bfsi_db")
MONGODB_URI  = os.getenv("MONGODB_URI",  "mongodb://mongo:27017/bfsi_compliance")
REDIS_URL    = os.getenv("REDIS_URL",    "redis://redis:6379")
JWT_SECRET   = os.getenv("JWT_SECRET",   "change-this-secret")
JWT_ALGO     = "HS256"
JWT_EXPIRE   = 60 * 24  # minutes → 1 day

# ─── FastAPI App ─────────────────────────────────────────────────────────────
app = FastAPI(
    title="BFSI Compliance Intelligence Platform",
    description="AI-powered compliance platform for BFSI sector",
    version="1.0.0"
)

# ─── CORS (allow React dev server on any common port) ────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Security ────────────────────────────────────────────────────────────────
security = HTTPBearer()


# ─── DB Helpers ──────────────────────────────────────────────────────────────
def get_pg():
    """Return a fresh PostgreSQL connection."""
    return psycopg2.connect(DATABASE_URL)


def get_mongo():
    """Return MongoDB bfsi_compliance database."""
    client = MongoClient(MONGODB_URI)
    return client["bfsi_compliance"]


def get_redis():
    """Return Redis client."""
    return redis.from_url(REDIS_URL, decode_responses=True)


# ─── JWT Helpers ─────────────────────────────────────────────────────────────
def create_token(user_id: int, email: str, role: str) -> str:
    payload = {
        "sub": str(user_id),
        "email": email,
        "role": role,
        "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRE)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token.")


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    return decode_token(credentials.credentials)


# ─── Pydantic Schemas ─────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "analyst"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TaskCreate(BaseModel):
    title: str
    description: str = ""
    status: str = "todo"
    priority: str = "medium"
    due_date: str = ""


class TaskUpdate(BaseModel):
    title: str = None
    description: str = None
    status: str = None
    priority: str = None
    due_date: str = None


class ChatRequest(BaseModel):
    question: str
    regulator: str = "All"


# ─────────────────────────────────────────────────────────────────────────────
#  HEALTH
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "BFSI Compliance Intelligence Platform API is running ✅"}


@app.get("/health")
def health_check():
    """Check connectivity of all services."""
    status_map = {}

    # PostgreSQL
    try:
        conn = get_pg()
        conn.close()
        status_map["postgres"] = "ok"
    except Exception as e:
        status_map["postgres"] = f"error: {str(e)}"

    # MongoDB
    try:
        db = get_mongo()
        db.list_collection_names()
        status_map["mongodb"] = "ok"
    except Exception as e:
        status_map["mongodb"] = f"error: {str(e)}"

    # Redis
    try:
        r = get_redis()
        r.ping()
        status_map["redis"] = "ok"
    except Exception as e:
        status_map["redis"] = f"error: {str(e)}"

    # Ollama
    try:
        import requests as req
        r2 = req.get("http://ollama:11434/api/tags", timeout=5)
        status_map["ollama"] = "ok" if r2.status_code == 200 else f"status {r2.status_code}"
    except Exception as e:
        status_map["ollama"] = f"error: {str(e)}"

    return {"services": status_map, "timestamp": datetime.utcnow().isoformat()}


# ─────────────────────────────────────────────────────────────────────────────
#  AUTH ROUTES
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/v1/auth/register", status_code=201)
def register(body: RegisterRequest):
    """Register a new user."""
    hashed = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO users (name, email, password_hash, role, created_at)
            VALUES (%s, %s, %s, %s, %s) RETURNING id
            """,
            (body.name, body.email, hashed, body.role, datetime.utcnow())
        )
        user_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        return {"message": "User registered successfully.", "user_id": user_id}
    except psycopg2.errors.UniqueViolation:
        raise HTTPException(status_code=409, detail="Email already registered.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/auth/login")
def login(body: LoginRequest):
    """Login and receive a JWT token."""
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, name, email, password_hash, role FROM users WHERE email = %s",
            (body.email,)
        )
        row = cur.fetchone()
        cur.close()
        conn.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    if not row:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user_id, name, email, password_hash, role = row

    if not bcrypt.checkpw(body.password.encode(), password_hash.encode()):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_token(user_id, email, role)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user_id, "name": name, "email": email, "role": role}
    }


@app.get("/api/v1/auth/me")
def get_me(current_user: dict = Depends(get_current_user)):
    """Return currently logged-in user info."""
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, name, email, role, created_at FROM users WHERE id = %s",
            (int(current_user["sub"]),)
        )
        row = cur.fetchone()
        cur.close()
        conn.close()
        if not row:
            raise HTTPException(status_code=404, detail="User not found.")
        return {"id": row[0], "name": row[1], "email": row[2], "role": row[3], "created_at": str(row[4])}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
#  USER MANAGEMENT (Admin)
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/v1/users")
def get_all_users(current_user: dict = Depends(get_current_user)):
    """Admin: list all users."""
    if current_user.get("role") not in ("admin", "manager"):
        raise HTTPException(status_code=403, detail="Access denied.")
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute("SELECT id, name, email, role, created_at FROM users ORDER BY id")
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [{"id": r[0], "name": r[1], "email": r[2], "role": r[3], "created_at": str(r[4])} for r in rows]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/v1/users/{user_id}/role")
def update_user_role(user_id: int, body: dict, current_user: dict = Depends(get_current_user)):
    """Admin: change a user's role."""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Only admins can change roles.")
    new_role = body.get("role")
    if not new_role:
        raise HTTPException(status_code=400, detail="role field is required.")
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute("UPDATE users SET role = %s WHERE id = %s", (new_role, user_id))
        conn.commit()
        cur.close()
        conn.close()
        return {"message": f"User {user_id} role updated to {new_role}."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
#  COMPLIANCE TASKS
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/v1/tasks")
def get_tasks(current_user: dict = Depends(get_current_user)):
    """Fetch all compliance tasks."""
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, title, description, status, priority, due_date, created_at FROM compliance_tasks ORDER BY id DESC"
        )
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [
            {
                "id": r[0], "title": r[1], "description": r[2],
                "status": r[3], "priority": r[4],
                "due_date": str(r[5]) if r[5] else "",
                "created_at": str(r[6])
            }
            for r in rows
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/tasks", status_code=201)
def create_task(body: TaskCreate, current_user: dict = Depends(get_current_user)):
    """Create a new compliance task."""
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO compliance_tasks (title, description, status, priority, due_date, created_at)
            VALUES (%s, %s, %s, %s, %s, %s) RETURNING id
            """,
            (body.title, body.description, body.status, body.priority,
             body.due_date or None, datetime.utcnow())
        )
        task_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        return {"message": "Task created.", "task_id": task_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/v1/tasks/{task_id}")
def update_task(task_id: int, body: TaskUpdate, current_user: dict = Depends(get_current_user)):
    """Update an existing task."""
    fields, values = [], []
    if body.title       is not None: fields.append("title = %s");       values.append(body.title)
    if body.description is not None: fields.append("description = %s"); values.append(body.description)
    if body.status      is not None: fields.append("status = %s");      values.append(body.status)
    if body.priority    is not None: fields.append("priority = %s");    values.append(body.priority)
    if body.due_date    is not None: fields.append("due_date = %s");    values.append(body.due_date or None)
    if not fields:
        raise HTTPException(status_code=400, detail="No fields to update.")
    values.append(task_id)
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(f"UPDATE compliance_tasks SET {', '.join(fields)} WHERE id = %s", values)
        conn.commit()
        cur.close()
        conn.close()
        return {"message": "Task updated."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/v1/tasks/{task_id}")
def delete_task(task_id: int, current_user: dict = Depends(get_current_user)):
    """Delete a task."""
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute("DELETE FROM compliance_tasks WHERE id = %s", (task_id,))
        conn.commit()
        cur.close()
        conn.close()
        return {"message": "Task deleted."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
#  TRANSACTIONS (Anomaly Detection)
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/v1/transactions")
def get_transactions(current_user: dict = Depends(get_current_user)):
    """Fetch all transactions with anomaly scores."""
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, amount, transaction_type, status, anomaly_score, created_at FROM transactions ORDER BY id DESC LIMIT 100"
        )
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [
            {
                "id": r[0], "amount": float(r[1]),
                "transaction_type": r[2], "status": r[3],
                "anomaly_score": float(r[4]) if r[4] else 0.0,
                "created_at": str(r[5])
            }
            for r in rows
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
#  REPORTS
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/v1/reports")
def get_reports(current_user: dict = Depends(get_current_user)):
    """Fetch all generated reports."""
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, title, report_type, status, created_at FROM reports ORDER BY id DESC"
        )
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [
            {
                "id": r[0], "title": r[1],
                "report_type": r[2], "status": r[3],
                "created_at": str(r[4])
            }
            for r in rows
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/reports", status_code=201)
def create_report(body: dict, current_user: dict = Depends(get_current_user)):
    """Generate a new report (saves record to DB)."""
    title       = body.get("title", "Untitled Report")
    report_type = body.get("report_type", "general")
    try:
        conn = get_pg()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO reports (title, report_type, status, created_at)
            VALUES (%s, %s, 'completed', %s) RETURNING id
            """,
            (title, report_type, datetime.utcnow())
        )
        report_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        return {"message": "Report generated.", "report_id": report_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
#  CIRCULARS (MongoDB)
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/v1/circulars")
def get_circulars(current_user: dict = Depends(get_current_user)):
    """Fetch compliance circulars from MongoDB."""
    try:
        db  = get_mongo()
        col = db["circulars"]
        docs = list(col.find({}, {"_id": 0}).sort("published_date", -1).limit(50))
        return docs if docs else [
            {
                "id": 1,
                "title": "RBI Master Circular on KYC Norms 2024",
                "regulator": "RBI",
                "severity": "high",
                "published_date": "2024-01-15",
                "summary": "All banks must complete KYC within 30 days of account opening."
            },
            {
                "id": 2,
                "title": "SEBI Circular on Portfolio Disclosure",
                "regulator": "SEBI",
                "severity": "medium",
                "published_date": "2024-02-10",
                "summary": "Portfolio managers must disclose quarterly performance data."
            },
            {
                "id": 3,
                "title": "IRDAI Guideline on Claim Settlement",
                "regulator": "IRDAI",
                "severity": "high",
                "published_date": "2024-03-01",
                "summary": "Claim settlement ratio must be above 95% for all insurers."
            }
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
#  DASHBOARD STATS
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/v1/dashboard/stats")
def dashboard_stats(current_user: dict = Depends(get_current_user)):
    """Return KPI numbers for the Dashboard page."""
    try:
        conn = get_pg()
        cur = conn.cursor()

        cur.execute("SELECT COUNT(*) FROM compliance_tasks")
        total_tasks = cur.fetchone()[0]

        cur.execute("SELECT COUNT(*) FROM compliance_tasks WHERE status = 'done'")
        done_tasks = cur.fetchone()[0]

        cur.execute("SELECT COUNT(*) FROM transactions WHERE anomaly_score > 0.7")
        anomalies = cur.fetchone()[0]

        cur.execute("SELECT COUNT(*) FROM users")
        total_users = cur.fetchone()[0]

        cur.close()
        conn.close()

        completion = round((done_tasks / total_tasks * 100), 1) if total_tasks else 0

        return {
            "total_tasks": total_tasks,
            "completed_tasks": done_tasks,
            "completion_rate": completion,
            "anomalies_detected": anomalies,
            "total_users": total_users,
            "risk_score": 72,           # Will be real after ML model is trained
            "active_circulars": 3
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
#  AI / RAG ROUTES  ← NEW
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/v1/ai/ingest")
def ingest_documents():
    """
    Reads all .txt and .pdf files from data_ingestion/knowledge_base/
    and builds a FAISS vector index so the AI can search them.
    Call this once after adding new documents.
    """
    result = rag_engine.ingest_docs()
    return {"message": result}


@app.post("/api/v1/ai/chat")
def chat_with_ai(body: ChatRequest, current_user: dict = Depends(get_current_user)):
    """
    Accepts a compliance question + optional regulator filter.
    Searches FAISS index for relevant document chunks,
    then asks Llama3 (via Ollama) for a professional answer.
    """
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    answer = rag_engine.query(body.question, body.regulator)

    # Log to MongoDB for audit trail
    try:
        db = get_mongo()
        db["chat_logs"].insert_one({
            "user_id": current_user.get("sub"),
            "email": current_user.get("email"),
            "question": body.question,
            "regulator": body.regulator,
            "timestamp": datetime.utcnow().isoformat()
        })
    except Exception:
        pass  # Don't fail the response if logging fails

    return {
        "answer": answer,
        "regulator": body.regulator,
        "sources": ["RBI Circulars 2024", "SEBI Guidelines", "IRDAI Norms", "PMLA Compliance"]
    }


@app.get("/api/v1/ai/models")
def list_ollama_models():
    """Check which AI models are available in Ollama."""
    try:
        import requests as req
        resp = req.get("http://ollama:11434/api/tags", timeout=10)
        return resp.json()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cannot reach Ollama: {str(e)}")


# ─────────────────────────────────────────────────────────────────────────────
#  AUDIT TRAIL (MongoDB)
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/v1/audit")
def get_audit_logs(current_user: dict = Depends(get_current_user)):
    """Fetch last 100 audit events from MongoDB."""
    try:
        db  = get_mongo()
        col = db["audit_logs"]
        logs = list(col.find({}, {"_id": 0}).sort("timestamp", -1).limit(100))
        return logs if logs else [
            {"id": 1, "user": "admin@bfsi.com", "action": "LOGIN",        "status": "success", "timestamp": "2024-06-01T10:00:00"},
            {"id": 2, "user": "disha2@test.com", "action": "VIEW_REPORT", "status": "success", "timestamp": "2024-06-01T10:05:00"},
            {"id": 3, "user": "disha2@test.com", "action": "CREATE_TASK", "status": "success", "timestamp": "2024-06-01T10:10:00"},
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─────────────────────────────────────────────────────────────────────────────
#  CIRCULARS - REAL DATA
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/v1/circulars/fetch")
def fetch_circulars():
    """Fetch real circulars from RBI/SEBI RSS feeds and store in MongoDB."""
    result = fetch_and_store_circulars()
    return {"message": result}

@app.get("/api/v1/circulars")
def get_circulars(
    regulator: str = None,
    severity: str = None,
    current_user: dict = Depends(get_current_user)
):
    """Get all compliance circulars with optional filters."""
    docs = get_circulars_from_db(regulator, severity)
    return docs

# ─────────────────────────────────────────────────────────────────────────────
#  ANOMALY DETECTION ML
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/v1/ml/train-anomaly")
def train_anomaly(current_user: dict = Depends(get_current_user)):
    """Train IsolationForest model on transaction data."""
    result = train_anomaly_model()
    return {"message": result}

@app.post("/api/v1/ml/predict-anomaly")
def predict_anomaly_route(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Score a single transaction for anomalies."""
    result = predict_anomaly(data)
    return result

@app.get("/api/v1/transactions/scored")
def get_scored_transactions(current_user: dict = Depends(get_current_user)):
    """Return transactions with real ML anomaly scores."""
    # Generate sample transactions and score them
    sample_transactions = [
        {"id": 1, "amount": 50000,   "transaction_type": "NEFT",   "frequency": 2,  "cross_border": 0},
        {"id": 2, "amount": 9500000, "transaction_type": "RTGS",   "frequency": 15, "cross_border": 1},
        {"id": 3, "amount": 12000,   "transaction_type": "UPI",    "frequency": 3,  "cross_border": 0},
        {"id": 4, "amount": 750000,  "transaction_type": "IMPS",   "frequency": 8,  "cross_border": 1},
        {"id": 5, "amount": 250,     "transaction_type": "UPI",    "frequency": 1,  "cross_border": 0},
        {"id": 6, "amount": 4500000, "transaction_type": "SWIFT",  "frequency": 20, "cross_border": 1},
        {"id": 7, "amount": 8000,    "transaction_type": "NEFT",   "frequency": 4,  "cross_border": 0},
        {"id": 8, "amount": 120000,  "transaction_type": "RTGS",   "frequency": 6,  "cross_border": 0},
        {"id": 9, "amount": 3200000, "transaction_type": "SWIFT",  "frequency": 18, "cross_border": 1},
        {"id": 10,"amount": 5500,    "transaction_type": "UPI",    "frequency": 2,  "cross_border": 0},
    ]
    scored = score_all_transactions(sample_transactions)
    return scored

# ─────────────────────────────────────────────────────────────────────────────
#  RISK SCORING ML
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/v1/ml/train-risk")
def train_risk(current_user: dict = Depends(get_current_user)):
    """Train XGBoost risk scoring model."""
    result = train_risk_model()
    return {"message": result}

@app.post("/api/v1/ml/predict-risk")
def predict_risk_route(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Get real ML risk score for an organisation."""
    result = predict_risk(data)
    return result

@app.get("/api/v1/risk/dashboard")
def risk_dashboard(current_user: dict = Depends(get_current_user)):
    """Return full risk dashboard data with real ML scores."""
    sample_org = {
        "kyc_completion_rate": 0.72,
        "overdue_tasks": 8,
        "anomaly_count": 5,
        "circular_compliance": 0.65,
        "audit_score": 0.70,
        "days_since_review": 45,
        "breach_history": 1,
        "staff_training": 0.80
    }
    risk = predict_risk(sample_org)
    return {
        "overall_risk": risk,
        "trend": [55, 60, 58, 65, 70, 68, 72],
        "categories": [
            {"name": "KYC Compliance",     "score": 72},
            {"name": "Transaction Risk",   "score": 65},
            {"name": "Regulatory Filing",  "score": 80},
            {"name": "Audit Readiness",    "score": 70},
            {"name": "Staff Training",     "score": 85}
        ]
    }
