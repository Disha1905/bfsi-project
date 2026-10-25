content = open("frontend/src/components/Sidebar.jsx", encoding="utf-8").read()

if "fraud-alerts" in content:
    print("Already in Sidebar")
else:
    # Add icon
    content = content.replace(
        "contract:'📋',",
        "contract:'📋', fraud:'🚨',"
    )
    # Add nav item after contract-scanner
    content = content.replace(
        "{ path: '/contract-scanner', icon: 'contract', label: 'Contract Scanner' },",
        "{ path: '/contract-scanner', icon: 'contract', label: 'Contract Scanner' },\n  { path: '/fraud-alerts',      icon: 'fraud',    label: 'Fraud Alerts' },"
    )
    with open("frontend/src/components/Sidebar.jsx", "w", encoding="utf-8") as f:
        f.write(content)
    print("Sidebar updated with Fraud Alerts link")
