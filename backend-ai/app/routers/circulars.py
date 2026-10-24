from fastapi import APIRouter, UploadFile, File
from typing import Optional

router = APIRouter(
    prefix='/api/v1/circulars', tags=['Circulars']
)

MOCK_CIRCULARS = [
    {
        'id': 'CIR001',
        'title': 'Master Direction on KYC',
        'regulator': 'RBI',
        'circular_number': 'RBI/2024-25/101',
        'date': '2024-10-15',
        'category': 'KYC/AML',
        'status': 'Active',
        'impact': 'High',
        'summary': 'Updated KYC norms for all regulated entities including enhanced due diligence requirements for high-risk customers.',
        'tags': ['KYC', 'AML', 'Due Diligence']
    },
    {
        'id': 'CIR002',
        'title': 'Guidelines on Digital Lending',
        'regulator': 'RBI',
        'circular_number': 'RBI/2024-25/089',
        'date': '2024-09-20',
        'category': 'Digital Banking',
        'status': 'Active',
        'impact': 'High',
        'summary': 'Comprehensive framework for digital lending platforms covering customer protection, data privacy and grievance redressal.',
        'tags': ['Digital Lending', 'FinTech', 'Consumer Protection']
    },
    {
        'id': 'CIR003',
        'title': 'SEBI (LODR) Amendment Regulations 2024',
        'regulator': 'SEBI',
        'circular_number': 'SEBI/LAD-NRO/GN/2024/195',
        'date': '2024-08-30',
        'category': 'Listing Obligations',
        'status': 'Active',
        'impact': 'Medium',
        'summary': 'Amendments to Listing Obligations and Disclosure Requirements regulations for listed entities regarding board composition.',
        'tags': ['LODR', 'Corporate Governance', 'Listed Entities']
    },
    {
        'id': 'CIR004',
        'title': 'Insurance Regulatory and Development Authority Circular on Claim Settlement',
        'regulator': 'IRDAI',
        'circular_number': 'IRDAI/HLT/REG/CIR/2024/112',
        'date': '2024-07-10',
        'category': 'Insurance',
        'status': 'Active',
        'impact': 'Medium',
        'summary': 'Revised guidelines on health insurance claim settlement timelines and cashless facility norms.',
        'tags': ['Insurance', 'Claim Settlement', 'Health Insurance']
    },
    {
        'id': 'CIR005',
        'title': 'Prevention of Money Laundering - STR Filing Requirements',
        'regulator': 'RBI',
        'circular_number': 'RBI/2024-25/067',
        'date': '2024-06-05',
        'category': 'AML/CFT',
        'status': 'Active',
        'impact': 'High',
        'summary': 'Updated Suspicious Transaction Report filing requirements under PMLA 2002 with revised timelines and reporting formats.',
        'tags': ['PMLA', 'STR', 'AML', 'Compliance Reporting']
    },
    {
        'id': 'CIR006',
        'title': 'Capital Adequacy Requirements - Basel III Implementation',
        'regulator': 'RBI',
        'circular_number': 'RBI/2024-25/045',
        'date': '2024-05-01',
        'category': 'Capital Adequacy',
        'status': 'Active',
        'impact': 'High',
        'summary': 'Final guidelines on Basel III capital adequacy framework including CRAR requirements and capital conservation buffer.',
        'tags': ['Basel III', 'CRAR', 'Capital Adequacy', 'Banking']
    }
]

@router.get('')
async def get_circulars(regulator: Optional[str] = None):
    data = MOCK_CIRCULARS
    if regulator:
        data = [c for c in data if c['regulator'].lower() == regulator.lower()]
    return {'circulars': data, 'total': len(data)}

@router.get('/{circular_id}')
async def get_circular(circular_id: str):
    for c in MOCK_CIRCULARS:
        if c['id'] == circular_id:
            return c
    return {'circular_id': circular_id, 'error': 'Not found'}

@router.post('/upload')
async def upload_circular(file: UploadFile = File(...)):
    return {'message': 'Circular uploaded', 'filename': file.filename}

@router.post('/fetch')
async def trigger_fetch():
    return {'message': 'Fetch triggered', 'fetched': len(MOCK_CIRCULARS)}
