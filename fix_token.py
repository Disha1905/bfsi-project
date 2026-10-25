content = open("frontend/src/pages/ContractScanner.jsx", encoding="utf-8").read()

# Replace useAuth token with localStorage token
content = content.replace(
    'import { useAuth } from "../context/AuthContext"',
    '// AuthContext imported for future use'
)
content = content.replace(
    'const { token } = useAuth()',
    'const token = localStorage.getItem("token")'
)

with open("frontend/src/pages/ContractScanner.jsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Token source fixed")
