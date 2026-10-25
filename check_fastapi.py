with open("docker-compose.yml", encoding="utf-8") as f:
    content = f.read()

# Find and print everything between fastapi-backend and the next top-level service
import re
match = re.search(r'(  fastapi-backend:.*?)(?=\n  [a-z])', content, re.DOTALL)
if match:
    print(match.group(1))
else:
    print("fastapi-backend section not found - printing full file:")
    print(content)
