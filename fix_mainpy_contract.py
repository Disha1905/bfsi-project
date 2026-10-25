content = open("backend-ai/app/main.py", encoding="utf-8").read()

if "contract_scanner" in content:
    print("Already added - nothing to do")
else:
    # Add import line after: from app.routers import upload
    content = content.replace(
        "from app.routers import upload",
        "from app.routers import upload\nfrom app.routers import contract_scanner"
    )

    # Add include_router line after: app.include_router(rag.router, ...)
    content = content.replace(
        'app.include_router(rag.router,            prefix="/api/v1/rag",          tags=["RAG"])',
        'app.include_router(rag.router,            prefix="/api/v1/rag",          tags=["RAG"])\napp.include_router(contract_scanner.router, prefix="/api/v1/contracts",    tags=["Contracts"])'
    )

    with open("backend-ai/app/main.py", "w", encoding="utf-8") as f:
        f.write(content)
    print("main.py updated successfully")
