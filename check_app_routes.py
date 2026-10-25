content = open("frontend/src/App.jsx", encoding="utf-8").read()

print("=== CURRENT ROUTES ===")
for i, line in enumerate(content.splitlines()):
    if "Route" in line or "path=" in line or "import" in line and "pages" in line:
        print(f"Line {i}: {line}")
print("=== END ===")
