with open("docker-compose.yml", encoding="utf-8") as f:
    lines = f.readlines()
in_section = False
for i, line in enumerate(lines, start=1):
    if "fastapi-backend:" in line:
        in_section = True
    if in_section:
        print(f"{i:3}: {line}", end="")
    if in_section and i > 10 and line.strip().startswith("depends_on"):
        for j, l in enumerate(lines[i:i+6], start=i+1):
            print(f"{j:3}: {l}", end="")
        break
