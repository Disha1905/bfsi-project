content = open("frontend/src/components/Sidebar.jsx", encoding="utf-8").read()

if "contract-scanner" in content:
    print("Already in Sidebar")
else:
    # Add contract icon to ICONS object
    content = content.replace(
        "gear:'⚙️', upload:'📁', user:'👤',",
        "gear:'⚙️', upload:'📁', user:'👤', contract:'📋',"
    )

    # Add nav item to NAV_ITEMS array - insert after admin item
    content = content.replace(
        "{ path: '/admin',       icon: 'gear',   label: 'Admin Panel'          },",
        "{ path: '/admin',       icon: 'gear',   label: 'Admin Panel'          },\n  { path: '/contract-scanner', icon: 'contract', label: 'Contract Scanner' },"
    )

    with open("frontend/src/components/Sidebar.jsx", "w", encoding="utf-8") as f:
        f.write(content)
    print("Sidebar.jsx updated successfully")
