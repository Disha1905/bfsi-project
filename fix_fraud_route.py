content = open("frontend/src/App.jsx", encoding="utf-8").read()

if '/fraud-alerts' in content:
    print("Route already exists")
else:
    # Add fraud-alerts route right after contract-scanner route
    old = '<Route path="/contract-scanner" element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />'
    new = '<Route path="/contract-scanner" element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />\n          <Route path="/fraud-alerts"      element={<ProtectedRoute><FraudAlerts /></ProtectedRoute>} />'
    
    if old in content:
        content = content.replace(old, new)
        with open("frontend/src/App.jsx", "w", encoding="utf-8") as f:
            f.write(content)
        print("Route added successfully")
    else:
        print("ERROR - anchor text not found, printing line 53:")
        lines = content.splitlines()
        print(repr(lines[52]))
