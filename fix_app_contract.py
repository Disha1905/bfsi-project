content = open("frontend/src/App.jsx", encoding="utf-8").read()

if "ContractScanner" in content:
    print("Already in App.jsx")
else:
    # Add import at top with other page imports
    content = content.replace(
        "import DocumentUpload",
        "import ContractScanner from './pages/ContractScanner'\nimport DocumentUpload"
    )

    # Add route - find the upload route and add contract-scanner before it
    content = content.replace(
        "path='/upload'",
        "path='/contract-scanner' element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />\n        <Route path='/upload'"
    )

    with open("frontend/src/App.jsx", "w", encoding="utf-8") as f:
        f.write(content)
    print("App.jsx updated with ContractScanner route")
