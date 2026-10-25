with open("docker-compose.yml", encoding="utf-8") as f:
    original = f.readlines()

# Print full file so we can see structure
print("=== FULL docker-compose.yml ===")
for i, line in enumerate(original, start=1):
    print(f"{i:3}: {line}", end="")
