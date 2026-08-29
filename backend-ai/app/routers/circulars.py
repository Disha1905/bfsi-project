from fastapi import APIRouter, UploadFile, File
from typing import Optional

router = APIRouter(
    prefix='/api/v1/circulars', tags=['Circulars']
)

@router.get('')
async def get_circulars(
    regulator: Optional[str] = None
):
    return {'circulars': [], 'total': 0}

@router.get('/{circular_id}')
async def get_circular(circular_id: str):
    return {'circular_id': circular_id}

@router.post('/upload')
async def upload_circular(
    file: UploadFile = File(...)
):
    return {
        'message': 'Circular uploaded',
        'filename': file.filename
    }

@router.post('/fetch')
async def trigger_fetch():
    return {'message': 'Fetch triggered'}
