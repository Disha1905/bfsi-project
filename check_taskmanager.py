path = "frontend/src/pages/TaskManager.jsx"
with open(path, encoding="utf-8") as f:
    lines = f.readlines()

print("All lines containing 'page':")
for i, line in enumerate(lines, start=1):
    if "page" in line.lower():
        print(f"  {i:3}: {line}", end="")
