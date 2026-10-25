from fastapi import APIRouter
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix='/api/v1/circulars', tags=['Circulars'])

def get_mongo():
    client = AsyncIOMotorClient(os.getenv('MONGO_URL', 'mongodb://mongo:27017'))
    return client[os.getenv('MONGO_DB', 'bfsi_compliance')]

SEED_CIRCULARS = [
    { 'circular_id': 'RBI/2024/089', 'title': 'KYC Guidelines Update', 'issuer': 'RBI', 'category': 'KYC', 'date': '2024-10-01', 'status': 'Active', 'summary': 'Updated KYC norms for digital onboarding of customers.' },
    { 'circular_id': 'SEBI/HO/2024/112', 'title': 'Mutual Fund Disclosure Norms', 'issuer': 'SEBI', 'category': 'Disclosure', 'date': '2024-09-15', 'status': 'Active', 'summary': 'Enhanced disclosure requirements for mutual fund houses.' },
    { 'circular_id': 'RBI/2024/076', 'title': 'Capital Adequacy Framework', 'issuer': 'RBI', 'category': 'Capital', 'date': '2024-08-20', 'status': 'Active', 'summary': 'Revised capital adequacy ratios under Basel III norms.' },
    { 'circular_id': 'IRDAI/2024/034', 'title': 'Insurance Premium Guidelines', 'issuer': 'IRDAI', 'category': 'Insurance', 'date': '2024-07-10', 'status': 'Active', 'summary': 'New guidelines on premium calculation for life insurance products.' },
    { 'circular_id': 'RBI/2024/055', 'title': 'AML/CFT Framework Update', 'issuer': 'RBI', 'category': 'AML', 'date': '2024-06-05', 'status': 'Superseded', 'summary': 'Updated AML/CFT guidelines for scheduled commercial banks.' },
    { 'circular_id': 'SEBI/HO/2024/098', 'title': 'Insider Trading Regulations', 'issuer': 'SEBI', 'category': 'Trading', 'date': '2024-05-22', 'status': 'Active', 'summary': 'Strengthened insider trading prevention framework.' },
]

async def seed_if_empty(db):
    count = await db.circulars.count_documents({})
    if count == 0:
        await db.circulars.insert_many(SEED_CIRCULARS)

@router.get('')
async def get_circulars():
    db = get_mongo()
    await seed_if_empty(db)
    cursor = db.circulars.find({}, {'_id': 0}).sort('date', -1)
    circulars = await cursor.to_list(length=100)
    return {
        'circulars': circulars,
        'total': len(circulars),
        'active': sum(1 for c in circulars if c.get('status') == 'Active'),
    }

@router.post('')
async def create_circular(circular: dict):
    db = get_mongo()
    await db.circulars.insert_one(circular)
    return {'message': 'Circular created', 'circular_id': circular.get('circular_id')}
