import re

path = "docker-compose.yml"
with open(path, encoding="utf-8") as f:
    content = f.read()

# Find the fastapi-backend environment block and replace it entirely
old_pattern = re.compile(
    r'(  fastapi-backend:.*?environment:)(.*?)(    (ports|depends_on|volumes|networks|restart))',
    re.DOTALL
)

new_env = """
      POSTGRES_HOST: postgres
      POSTGRES_PORT: 5432
      POSTGRES_USER: bfsi_user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: bfsi_db
      MONGO_URL: mongodb://mongo:27017
      REDIS_URL: redis://redis:6379
      SECRET_KEY: supersecretkey123
      OLLAMA_URL: http://ollama:11434
    """

def replacer(m):
    return m.group(1) + new_env + "    " + m.group(4)

new_content = old_pattern.sub(replacer, content)

if new_content == content:
    print("WARNING: Pattern not matched - printing fastapi-backend section for inspection:")
    lines = content.split("\n")
    in_section = False
    for line in lines:
        if "fastapi-backend:" in line:
            in_section = True
        if in_section:
            print(line)
        if in_section and line.strip().startswith("depends_on"):
            break
else:
    with open(path, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("docker-compose.yml updated OK")
    print("Verifying POSTGRES lines in fastapi-backend section:")
    for line in new_content.split("\n"):
        if "POSTGRES" in line or "MONGO" in line or "REDIS" in line:
            print(f"  {line}")
