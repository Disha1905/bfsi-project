import boto3
from app.core.config import settings

class S3Client:
    def __init__(self):
        self.client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
        )
        self.bucket = settings.S3_BUCKET

    def upload_file(self, file_path: str, key: str) -> str:
        self.client.upload_file(
            file_path, self.bucket, key
        )
        return f's3://{self.bucket}/{key}'

    def get_presigned_url(
        self, key: str, expires: int = 3600
    ) -> str:
        return self.client.generate_presigned_url(
            'get_object',
            Params={'Bucket': self.bucket, 'Key': key},
            ExpiresIn=expires
        )

s3_client = S3Client()
