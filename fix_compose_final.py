content = """services:

  frontend:
    build: ./frontend
    ports:
      - '3000:80'
    depends_on:
      - fastapi-backend
    networks:
      - bfsi-net

  fastapi-backend:
    build: ./backend-ai
    ports:
      - '8000:8000'
    env_file:
      - .env
    volumes:
      - ./backend-ai/faiss_index:/app/faiss_index
      - ./backend-ai/ml_models:/app/ml_models
    depends_on:
      - postgres
      - mongo
      - redis
    networks:
      - bfsi-net

  nodejs-service:
    build: ./backend-node
    ports:
      - '4000:4000'
    env_file:
      - .env
    depends_on:
      - mongo
      - redis
    networks:
      - bfsi-net

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: bfsi_user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: bfsi_db
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - bfsi-net

  mongo:
    image: mongo:7.0
    ports:
      - '27017:27017'
    volumes:
      - mongo_data:/data/db
    networks:
      - bfsi-net

  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data
    networks:
      - bfsi-net

  ollama:
    image: ollama/ollama:latest
    ports:
      - '11434:11434'
    volumes:
      - ollama_models:/root/.ollama
    networks:
      - bfsi-net

volumes:
  postgres_data:
  mongo_data:
  redis_data:
  ollama_models:

networks:
  bfsi-net:
    driver: bridge
"""

with open("docker-compose.yml", "w", encoding="utf-8") as f:
    f.write(content)
print("docker-compose.yml written OK")

with open("docker-compose.yml", encoding="utf-8") as f:
    lines = f.readlines()
print(f"Total lines: {len(lines)}")
print("Lines 40-55:")
for i, line in enumerate(lines[39:55], start=40):
    print(f"  {i:3}: {line}", end="")
