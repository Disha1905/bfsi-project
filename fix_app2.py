content = open("frontend/src/App.jsx", encoding="utf-8").read()

print("ContractScanner already in App.jsx" if "ContractScanner" in content else "Not found - adding now...")

if "ContractScanner" not in content:
    # Find the last page import line and add after it
    # Look for DocumentUpload or Upload import
    if "DocumentUpload" in content:
        content = content.replace(
            "import DocumentUpload",
            "import ContractScanner from './pages/ContractScanner'\nimport DocumentUpload"
        )
    elif "Upload" in content and "import Upload" in content:
        content = content.replace(
            "import Upload",
            "import ContractScanner from './pages/ContractScanner'\nimport Upload"
        )
    else:
        # Just add after the last import block - find a safe anchor
        content = content.replace(
            "import { useAuth }",
            "import ContractScanner from './pages/ContractScanner'\nimport { useAuth }"
        )
    print("Import added")

if "contract-scanner" not in content:
    # Find /upload route or /admin route and add contract-scanner before it
    if "path='/upload'" in content:
        content = content.replace(
            "path='/upload'",
            "path='/contract-scanner' element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />\n        <Route path='/upload'"
        )
    elif 'path="/upload"' in content:
        content = content.replace(
            'path="/upload"',
            'path="/contract-scanner" element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />\n        <Route path="/upload"'
        )
    elif "path='/admin'" in content:
        content = content.replace(
            "path='/admin'",
            "path='/contract-scanner' element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />\n        <Route path='/admin'"
        )
    elif 'path="/admin"' in content:
        content = content.replace(
            'path="/admin"',
            'path="/contract-scanner" element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />\n        <Route path="/admin"'
        )
    print("Route added")

with open("frontend/src/App.jsx", "w", encoding="utf-8") as f:
    f.write(content)
print("App.jsx done")
