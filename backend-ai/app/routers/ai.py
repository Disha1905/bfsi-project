import os
import json
from datetime import datetime, timedelta
from typing import Optional
import asyncpg
import redis
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.utils.auth import get_current_user
from app.utils.rag_engine import RAGEngine

router = APIRouter()
_rag_singleton = None


def get_rag() -> RAGEngine:
    global _rag_singleton
    if _rag_singleton is None:
        _rag_singleton = RAGEngine()
    return _rag_singleton


class ChatRequest(BaseModel):
    question: str
    regulator: Optional[str] = "ALL"
    session_id: Optional[str] = None


class GapAnalysisRequest(BaseModel):
    circular_text: str
    auto_create_tasks: bool = True


async def _insert_remediation_tasks(tasks: list) -> int:
    if not tasks:
        return 0
    created = 0
    try:
        conn = await asyncpg.connect(
            host=os.getenv("POSTGRES_HOST", "postgres"),
            port=int(os.getenv("POSTGRES_PORT", 5432)),
            user=os.getenv("POSTGRES_USER", "bfsi_user"),
            password=os.getenv("POSTGRES_PASSWORD", "password"),
            database=os.getenv("POSTGRES_DB", "bfsi_db"),
        )
        try:
            due = (datetime.utcnow() + timedelta(days=14)).date()
            for t in tasks:
                await conn.execute(
                    """
                    INSERT INTO tasks (title, description, status, priority, category, assigned_to, due_date, created_at)
                    VALUES ($1, $2, 'Pending', $3, $4, $5, $6, NOW())
                    """,
                    t["title"], t["description"], t["priority"], t["category"], t["assigned_to"], due
                )
                created += 1
        finally:
            await conn.close()
    except Exception as e:
        print(f"[GapAgent] PostgreSQL task insert skipped: {e}")
    return created


def _publish_redis_alert(summary: dict, tasks_created: int):
    try:
        r = redis.Redis(
            host=os.getenv("REDIS_HOST", "redis"),
            port=int(os.getenv("REDIS_PORT", 6379)),
            decode_responses=True
        )
        payload = json.dumps({
            "type": "REGULATORY_GAP_ALERT",
            "severity": "HIGH" if summary["gaps_detected"] > 0 else "MEDIUM",
            "message": f"Gap Agent detected {summary['gaps_detected']} SOP gaps and auto-created {tasks_created} tasks.",
            "timestamp": datetime.utcnow().isoformat()
        })
        r.publish("compliance_alerts", payload)
    except Exception as e:
        print(f"[GapAgent] Redis publish skipped: {e}")


@router.post("/chat")
def chat(body: ChatRequest, user=Depends(get_current_user)):
    try:
        rag = get_rag()
        result = rag.query(body.question, regulator_filter=body.regulator)
        return {
            "answer": result["answer"],
            "citations": result["citations"],
            "grounded": result["grounded"],
            "question": body.question,
            "model": result["model"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/gap-analysis")
async def run_gap_analysis(body: GapAnalysisRequest, user=Depends(get_current_user)):
    try:
        rag = get_rag()
        report = rag.analyze_regulatory_gap(body.circular_text)
        tasks_created = 0
        if body.auto_create_tasks and report["recommended_tasks"]:
            tasks_created = await _insert_remediation_tasks(report["recommended_tasks"])
            _publish_redis_alert(report["summary"], tasks_created)
        report["tasks_auto_created"] = tasks_created
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/models")
def get_models(user=Depends(get_current_user)):
    return {
        "models": [
            {"name": "llama3", "type": "Grounded Regulatory LLM", "status": "active"},
            {"name": "all-MiniLM-L6-v2 + FAISS", "type": "Hybrid Vector Search", "status": "active"},
            {"name": "IsolationForest (5-feat)", "type": "AML Anomaly Detection", "status": "active"},
            {"name": "XGBoost + Feature Attribution", "type": "Explainable Entity Risk", "status": "active"},
        ]
    }
