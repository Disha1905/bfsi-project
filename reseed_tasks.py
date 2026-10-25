import asyncio
from datetime import date
import asyncpg

async def main():
    conn = await asyncpg.connect(
        host="localhost", port=5432,
        user="bfsi_user", password="password", database="bfsi_db"
    )
    deleted = await conn.execute("DELETE FROM tasks")
    print(f"Cleared: {deleted}")

    seed = [
        ("KYC Policy Review",        "Review KYC docs",             "Pending",     "HIGH",   "Compliance",  "Priya Sharma",  date(2025, 2, 28)),
        ("AML Transaction Audit",    "Audit Q4 transactions",       "In Progress", "HIGH",   "AML",         "Rahul Verma",   date(2025, 2, 15)),
        ("SEBI Circular Update",     "Implement SEBI requirements", "Completed",   "MEDIUM", "Regulatory",  "Anita Singh",   date(2025, 1, 31)),
        ("Risk Model Calibration",   "Recalibrate risk model",      "In Progress", "HIGH",   "Risk",        "Disha Patel",   date(2025, 3, 10)),
        ("Data Privacy Audit",       "Annual privacy audit",        "Pending",     "MEDIUM", "Privacy",     "Suresh Kumar",  date(2025, 3, 15)),
        ("Vendor Due Diligence",     "Fintech vendor review",       "Overdue",     "HIGH",   "Vendor",      "Meera Joshi",   date(2025, 1, 20)),
        ("Board Report Preparation", "Q1 compliance report",        "Pending",     "MEDIUM", "Reporting",   "Priya Sharma",  date(2025, 3, 31)),
        ("Staff Training Update",    "Update AML training",         "Completed",   "LOW",    "Training",    "Rahul Verma",   date(2025, 1, 25)),
        ("Sanctions List Refresh",   "Update sanctions list",       "Overdue",     "HIGH",   "AML",         "Anita Singh",   date(2025, 1, 10)),
        ("IT Security Review",       "Cybersecurity review",        "In Progress", "HIGH",   "IT Security", "Suresh Kumar",  date(2025, 2, 20)),
        ("Loan Policy Amendment",    "RBI loan policy update",      "Pending",     "MEDIUM", "Policy",      "Disha Patel",   date(2025, 3,  5)),
        ("Fraud Detection Tuning",   "Tune fraud thresholds",       "Completed",   "LOW",    "Fraud",       "Meera Joshi",   date(2025, 1, 30)),
    ]

    for row in seed:
        await conn.execute(
            "INSERT INTO tasks (title,description,status,priority,category,assigned_to,due_date) "
            "VALUES ($1,$2,$3,$4,$5,$6,$7)",
            row[0], row[1], row[2], row[3], row[4], row[5], row[6]
        )

    count = await conn.fetchval("SELECT COUNT(*) FROM tasks")
    print(f"Total rows: {count}")
    rows = await conn.fetch("SELECT status, COUNT(*) as cnt FROM tasks GROUP BY status ORDER BY status")
    for r in rows:
        print(f"  {r['status']:15} : {r['cnt']}")
    await conn.close()
    print("Seed complete")

asyncio.run(main())
