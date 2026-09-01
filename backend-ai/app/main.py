from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, circulars, qa, anomaly, risk
from app.core.database import create_tables

app = FastAPI(
    title="BFSI Compliance Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(circulars.router)
app.include_router(qa.router)
app.include_router(anomaly.router)
app.include_router(risk.router)

@app.on_event("startup")
async def startup():
    create_tables()

@app.get("/health")
async def health():
    return {"status": "healthy"}