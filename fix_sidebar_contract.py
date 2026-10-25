content = open("frontend/src/components/Sidebar.jsx", encoding="utf-8").read()

if "contract-scanner" in content:
    print("Already in Sidebar")
else:
    # Find the upload entry and add contract-scanner before it
    content = content.replace(
        "{ path: '/upload'",
        "{ path: '/contract-scanner', label: 'Contract Scanner', icon: 'P' },\n    { path: '/upload'"
    )
    with open("frontend/src/components/Sidebar.jsx", "w", encoding="utf-8") as f:
        f.write(content)
    print("Sidebar updated with Contract Scanner link")
