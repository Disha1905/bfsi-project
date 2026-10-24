from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth
from app.routers import circulars
from app.routers import reports
from app.routers import nlp as nlp_router
from app.routers import ml
from app.routers import transactions
from app.routers import risk_dashboard
from app.routers import tasks
from app.routers import dashboard
from app.routers import audit
from app.routers import ai

app = FastAPI(title="BFSI Compliance Intelligence Platform", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# These 3 routers have prefix HARDCODED inside them -- include with NO prefix here
app.include_router(auth.router)
app.include_router(circulars.router)
app.include_router(reports.router)

# These routers have NO hardcoded prefix -- give them prefix here
app.include_router(nlp_router.router,      prefix="/api/v1/nlp",          tags=["NLP"])
app.include_router(ml.router,              prefix="/api/v1/ml",           tags=["ML"])
app.include_router(transactions.router,    prefix="/api/v1/transactions", tags=["Transactions"])
app.include_router(risk_dashboard.router,  prefix="/api/v1/risk",         tags=["Risk"])
app.include_router(tasks.router,           prefix="/api/v1/tasks",        tags=["Tasks"])
app.include_router(dashboard.router,       prefix="/api/v1/dashboard",    tags=["Dashboard"])
app.include_router(audit.router,           prefix="/api/v1/audit",        tags=["Audit"])
app.include_router(ai.router,              prefix="/api/v1/ai",           tags=["AI"])

@app.get("/")
def root():
    return {"message": "BFSI Compliance Intelligence Platform", "status": "running", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}
