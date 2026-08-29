from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = 'postgresql://bfsi_user:password@localhost/bfsi_db'
    MONGODB_URI: str = 'mongodb://localhost:27017/bfsi_compliance'
    REDIS_URL: str = 'redis://localhost:6379'
    JWT_SECRET: str = 'change-this-secret'
    JWT_ALGORITHM: str = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    AWS_ACCESS_KEY_ID: str = ''
    AWS_SECRET_ACCESS_KEY: str = ''
    S3_BUCKET: str = 'bfsi-compliance-docs'
    OLLAMA_URL: str = 'http://localhost:11434'
    GEMINI_API_KEY: str = ''
    SMTP_USER: str = ''
    SMTP_PASS: str = ''

    class Config:
        env_file = '.env'

settings = Settings()
