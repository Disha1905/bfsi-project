import os

content = """\
import os
import asyncpg
from fastapi import APIRouter

router = APIRouter(tags=["Tasks"])


async def get_conn():
    return await asyncpg.connect(
        host=os.getenv("POSTGRES_HOST", "postgres"),
        port=int(os.getenv("POSTGRES_PORT", 5432)),
        user=os.getenv("POSTGRES_USER", "bfsi_user"),
        password=os.getenv("POSTGRES_PASSWORD", "password"),
        database=os.getenv("POSTGRES_DB", "bfsi_db"),
    )


@router.get("/")
async def get_tasks():
    conn = await get_conn()
    try:
        rows = await conn.fetch("SELECT * FROM tasks ORDER BY created_at DESC")
        tasks = []
        for r in rows:
            tasks.append({
                "id": str(r["id"]),
                "title": r["title"],
                "description": r["description"],
                "status": r["status"],
                "priority": r["priority"],
                "category": r["category"],
                "assigned_to": r["assigned_to"],
                "due_date": str(r["due_date"]) if r["due_date"] else None,
                "created_at": str(r["created_at"]),
            })
        statuses = [t["status"] for t in tasks]
        return {
            "total": len(tasks),
            "pending": statuses.count("Pending"),
            "in_progress": statuses.count("In Progress"),
            "completed": statuses.count("Completed"),
            "overdue": statuses.count("Overdue"),
            "tasks": tasks,
        }
    finally:
        await conn.close()
"""

path = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "backend-ai", "app", "routers", "tasks.py"
)
with open(path, "w", encoding="utf-8") as f:
    f.write(content)
print("tasks.py written OK")
print("Verifying first 5 lines:")
with open(path, encoding="utf-8") as f:
    for i, line in enumerate(f):
        if i < 5: print(f"  {i+1}: {line}", end="")
