content = open("frontend/src/pages/ContractScanner.jsx", encoding="utf-8").read()

# Fix 1: safety guard on result.results.map
content = content.replace(
    "{result.results.map((row, i) => (",
    "{(result.results || []).map((row, i) => ("
)

# Fix 2: safety guard on result.results.length
content = content.replace(
    "{result.results.length === 0 ? (",
    "{(result.results || []).length === 0 ? ("
)

with open("frontend/src/pages/ContractScanner.jsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Safety guards added")
