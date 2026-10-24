from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user

router = APIRouter()

TASKS = [
    { "id": 1,  "title": "KYC Audit Report Submission",    "category": "KYC",         "priority": "HIGH",   "due_date": "2026-10-31", "assigned_to": "Compliance Team", "status": "Pending" },
    { "id": 2,  "title": "AML Policy Review",              "category": "AML",         "priority": "HIGH",   "due_date": "2026-11-05", "assigned_to": "Risk Team",       "status": "In Progress" },
    { "id": 3,  "title": "SEBI Circular Compliance Check", "category": "SEBI",        "priority": "MEDIUM", "due_date": "2026-11-10", "assigned_to": "Legal Team",      "status": "Pending" },
    { "id": 4,  "title": "Capital Adequacy Reporting",     "category": "RBI",         "priority": "HIGH",   "due_date": "2026-10-15", "assigned_to": "Finance Team",    "status": "Overdue" },
    { "id": 5,  "title": "Data Privacy Assessment",        "category": "IT",          "priority": "MEDIUM", "due_date": "2026-11-20", "assigned_to": "IT Team",         "status": "In Progress" },
    { "id": 6,  "title": "STR Filing - October",           "category": "PMLA",        "priority": "HIGH",   "due_date": "2026-10-30", "assigned_to": "Compliance Team", "status": "Pending" },
    { "id": 7,  "title": "IRDAI Claim Settlement Review",  "category": "IRDAI",       "priority": "MEDIUM", "due_date": "2026-10-01", "assigned_to": "Operations Team", "status": "Completed" },
    { "id": 8,  "title": "Cyber Security Audit",           "category": "IT",          "priority": "MEDIUM", "due_date": "2026-09-30", "assigned_to": "IT Team",         "status": "Completed" },
    { "id": 9,  "title": "Board Compliance Report",        "category": "Governance",  "priority": "LOW",    "due_date": "2026-09-15", "assigned_to": "Legal Team",      "status": "Completed" },
    { "id": 10, "title": "Vendor Due Diligence",           "category": "Procurement", "priority": "LOW",    "due_date": "2026-11-25", "assigned_to": "Procurement Team","status": "Pending" },
    { "id": 11, "title": "PMLA Training Session",          "category": "PMLA",        "priority": "MEDIUM", "due_date": "2026-09-20", "assigned_to": "HR Team",         "status": "Completed" },
    { "id": 12, "title": "Liquidity Coverage Ratio Report","category": "RBI",         "priority": "HIGH",   "due_date": "2026-10-20", "assigned_to": "Finance Team",    "status": "Overdue" },
]

@router.get("/")
def get_tasks(current_user: dict = Depends(get_current_user)):
    return {
        "tasks": TASKS,
        "total": len(TASKS),
        "pending": len([t for t in TASKS if t["status"] == "Pending"]),
        "in_progress": len([t for t in TASKS if t["status"] == "In Progress"]),
        "completed": len([t for t in TASKS if t["status"] == "Completed"]),
        "overdue": len([t for t in TASKS if t["status"] == "Overdue"])
    }

@router.get("/{task_id}")
def get_task(task_id: int, current_user: dict = Depends(get_current_user)):
    task = next((t for t in TASKS if t["id"] == task_id), None)
    if not task:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Task not found")
    return task
