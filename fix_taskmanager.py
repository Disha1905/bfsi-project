import re

path = "frontend/src/pages/TaskManager.jsx"
with open(path, encoding="utf-8") as f:
    content = f.read()

# Rename style variable 'page' to 'pageStyle' everywhere it is used as a style object
# Only rename the const declaration and its usage as style prop, not the pagination state
content = content.replace(
    "const page      = { padding:",
    "const pageStyle = { padding:"
)
content = content.replace(
    "const page = { padding:",
    "const pageStyle = { padding:"
)
# Replace usage of page style in JSX - style={page} -> style={pageStyle}
# But only where it refers to the container style, not pagination
# We replace style={page} carefully
content = content.replace("style={page}", "style={pageStyle}")

with open(path, "w", encoding="utf-8") as f:
    f.write(content)

print("TaskManager.jsx fixed")
print("Verifying lines 35-45:")
lines = content.split("\n")
for i, line in enumerate(lines[34:45], start=35):
    print(f"  {i}: {line}")
