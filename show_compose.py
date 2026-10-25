path = "docker-compose.yml"
with open(path, encoding="utf-8") as f:
    lines = f.readlines()

print("=== Full docker-compose.yml ===")
for i, line in enumerate(lines):
    print(f"{i+1:3}: {line}", end="")
