content = open("backend-ai/app/main.py", encoding="utf-8").read()

print("=== CURRENT IMPORTS (last 5 router imports) ===")
lines = content.splitlines()
for i, line in enumerate(lines):
    if "router" in line and ("import" in line or "include_router" in line):
        print(f"Line {i}: {line}")

print("=== DONE ===")
