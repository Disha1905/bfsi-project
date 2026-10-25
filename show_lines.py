with open("docker-compose.yml", encoding="utf-8") as f:
    lines = f.readlines()
print("=== Lines 45-60 ===")
for i, line in enumerate(lines[44:60], start=45):
    print(f"{i:3}: {line}", end="")
