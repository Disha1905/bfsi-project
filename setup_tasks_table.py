import asyncio
import asyncpg

async def main():
    # Try every likely credential combination
    configs = [
        {"user": "bfsi_user",  "password": "bfsi_pass", "database": "bfsi_db"},
        {"user": "bfsi_user",  "password": "password",  "database": "bfsi_db"},
        {"user": "bfsi_user",  "password": "bfsi_pass", "database": "bfsi"},
        {"user": "bfsi_user",  "password": "password",  "database": "bfsi"},
        {"user": "postgres",   "password": "password",  "database": "bfsi"},
        {"user": "postgres",   "password": "postgres",  "database": "bfsi"},
        {"user": "postgres",   "password": "password",  "database": "bfsi_db"},
    ]

    conn = None
    used = None
    for cfg in configs:
        try:
            conn = await asyncpg.connect(host="localhost", port=5432, **cfg)
            used = cfg
            print(f"SUCCESS: user={cfg['user']}  password={cfg['password']}  database={cfg['database']}")
            break
        except Exception as e:
            print(f"FAIL: {cfg['user']}/{cfg['password']}/{cfg['database']} -> {e}")

    if not conn:
        print("\nERROR: No credentials worked.")
        print("Run this and paste output:")
        print("  docker compose logs --tail 30 postgres")
        return

    # Enable UUID support
    await conn.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto")
    print("pgcrypto extension ready")

    # Create table
    await conn.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            title VARCHAR(255) NOT NULL,
            description TEXT,
            status VARCHAR(50) DEFAULT 'Pending',
            priority VARCHAR(20) DEFAULT 'MEDIUM',
            category VARCHAR(100),
            assigned_to VARCHAR(100),
            due_date DATE,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
        )
    """)
    print("tasks table ready")

    count = await conn.fetchval("SELECT COUNT(*) FROM tasks")
    print(f"Current row count: {count}")

    if count == 0:
        seed = [
            ("KYC Policy Review",        "Review KYC docs",            "Pending",     "HIGH",   "Compliance",  "Priya Sharma",  "2025-02-28"),
            ("AML Transaction Audit",    "Audit Q4 transactions",      "In Progress", "HIGH",   "AML",         "Rahul Verma",   "2025-02-15"),
            ("SEBI Circular Update",     "Implement SEBI requirements","Completed",   "MEDIUM", "Regulatory",  "Anita Singh",   "2025-01-31"),
            ("Risk Model Calibration",   "Recalibrate risk model",     "In Progress", "HIGH",   "Risk",        "Disha Patel",   "2025-03-10"),
            ("Data Privacy Audit",       "Annual privacy audit",       "Pending",     "MEDIUM", "Privacy",     "Suresh Kumar",  "2025-03-15"),
            ("Vendor Due Diligence",     "Fintech vendor review",      "Overdue",     "HIGH",   "Vendor",      "Meera Joshi",   "2025-01-20"),
            ("Board Report Preparation", "Q1 compliance report",       "Pending",     "MEDIUM", "Reporting",   "Priya Sharma",  "2025-03-31"),
            ("Staff Training Update",    "Update AML training",        "Completed",   "LOW",    "Training",    "Rahul Verma",   "2025-01-25"),
            ("Sanctions List Refresh",   "Update sanctions list",      "Overdue",     "HIGH",   "AML",         "Anita Singh",   "2025-01-10"),
            ("IT Security Review",       "Cybersecurity review",       "In Progress", "HIGH",   "IT Security", "Suresh Kumar",  "2025-02-20"),
            ("Loan Policy Amendment",    "RBI loan policy update",     "Pending",     "MEDIUM", "Policy",      "Disha Patel",   "2025-03-05"),
            ("Fraud Detection Tuning",   "Tune fraud thresholds",      "Completed",   "LOW",    "Fraud",       "Meera Joshi",   "2025-01-30"),
        ]
        for row in seed:
            await conn.execute(
                "INSERT INTO tasks (title,description,status,priority,category,assigned_to,due_date) "
                "VALUES ($1,$2,$3,$4,$5,$6,$7)",
                row[0], row[1], row[2], row[3], row[4], row[5], row[6]
            )
        count2 = await conn.fetchval("SELECT COUNT(*) FROM tasks")
        print(f"Seeded {count2} rows successfully!")
    else:
        print(f"Table already has {count} rows — skipping seed")

    rows = await conn.fetch(
        "SELECT status, COUNT(*) as cnt FROM tasks GROUP BY status ORDER BY status"
    )
    print("\nBreakdown:")
    for r in rows:
        print(f"  {r['status']:15} : {r['cnt']}")

    await conn.close()
    print(f"\nUSE THESE VALUES IN tasks.py:")
    print(f"  user     = {used['user']}")
    print(f"  password = {used['password']}")
    print(f"  database = {used['database']}")

asyncio.run(main())