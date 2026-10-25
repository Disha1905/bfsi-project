content = open("backend-ai/app/main.py", encoding="utf-8").read()
if "contract_scanner" not in content:
    content = content.replace(
        "from app.routers.rag import router as rag_router",
        "from app.routers.rag import router as rag_router\nfrom app.routers.contract_scanner import router as contract_router"
    )
    content = content.replace(
        'app.include_router(rag_router, prefix="/api/v1/rag")',
        'app.include_router(rag_router, prefix="/api/v1/rag")\napp.include_router(contract_router, prefix="/api/v1/contracts")'
    )
    with open("backend-ai/app/main.py", "w", encoding="utf-8") as f:
        f.write(content)
    print("main.py updated")
else:
    print("Already added")
