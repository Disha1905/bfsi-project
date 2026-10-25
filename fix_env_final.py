import os

path = ".env"
try:
    with open(path, encoding="utf-8") as f:
        lines = f.readlines()
except FileNotFoundError:
    lines = []

keys_to_set = {
    "POSTGRES_HOST": "postgres",
    "POSTGRES_PORT": "5432",
    "POSTGRES_USER": "bfsi_user",
    "POSTGRES_PASSWORD": "password",
    "POSTGRES_DB": "bfsi_db",
}

new_lines = []
replaced = set()
for line in lines:
    if "=" in line:
        key = line.split("=")[0].strip()
        if key in keys_to_set:
            new_lines.append(f"{key}={keys_to_set[key]}\n")
            replaced.add(key)
        else:
            new_lines.append(line)
    else:
        new_lines.append(line)

for key, val in keys_to_set.items():
    if key not in replaced:
        new_lines.append(f"{key}={val}\n")

with open(path, "w", encoding="utf-8") as f:
    f.writelines(new_lines)

print(".env updated OK")
for key, val in keys_to_set.items():
    print(f"  {key}={val}")
