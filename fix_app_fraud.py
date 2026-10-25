content = open("frontend/src/App.jsx", encoding="utf-8").read()

if "FraudAlerts" in content:
    print("Already in App.jsx")
else:
    content = content.replace(
        "import ContractScanner from './pages/ContractScanner'",
        "import ContractScanner from './pages/ContractScanner'\nimport FraudAlerts from './pages/FraudAlerts'"
    )
    content = content.replace(
        "path='/contract-scanner'",
        "path='/fraud-alerts' element={<ProtectedRoute><FraudAlerts /></ProtectedRoute>} />\n        <Route path='/contract-scanner'"
    )
    with open("frontend/src/App.jsx", "w", encoding="utf-8") as f:
        f.write(content)
    print("App.jsx updated with FraudAlerts route")
