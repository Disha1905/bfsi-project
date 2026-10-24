from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

TASKS = [
    {'id': 1, 'title': 'KYC Audit Report Submission',       'description': 'Submit quarterly KYC audit report to RBI',         'priority': 'high',   'status': 'pending',     'due_date': '2026-10-31', 'assignee': 'Disha'},
    {'id': 2, 'title': 'AML Policy Review',                  'description': 'Annual review of Anti-Money Laundering policy',    'priority': 'high',   'status': 'in_progress', 'due_date': '2026-11-05', 'assignee': 'Rahul'},
    {'id': 3, 'title': 'SEBI Circular Compliance Check',     'description': 'Review new SEBI LODR amendment requirements',      'priority': 'medium', 'status': 'pending',     'due_date': '2026-11-10', 'assignee': 'Priya'},
    {'id': 4, 'title': 'Capital Adequacy Reporting',         'description': 'Prepare Basel III CRAR compliance report',         'priority': 'high',   'status': 'overdue',     'due_date': '2026-10-15', 'assignee': 'Disha'},
    {'id': 5, 'title': 'Data Privacy Assessment',            'description': 'Conduct annual data privacy impact assessment',    'priority': 'medium', 'status': 'in_progress', 'due_date': '2026-11-20', 'assignee': 'Amit'},
    {'id': 6, 'title': 'STR Filing - October',               'description': 'File Suspicious Transaction Reports for October',  'priority': 'high',   'status': 'pending',     'due_date': '2026-10-30', 'assignee': 'Rahul'},
    {'id': 7, 'title': 'IRDAI Claim Settlement Review',      'description': 'Review claim settlement ratios for Q2 2026',      'priority': 'medium', 'status': 'completed',   'due_date': '2026-10-01', 'assignee': 'Priya'},
    {'id': 8, 'title': 'Cyber Security Audit',               'description': 'Annual IT and cyber security compliance audit',    'priority': 'medium', 'status': 'completed',   'due_date': '2026-09-30', 'assignee': 'Admin'},
    {'id': 9, 'title': 'Board Compliance Report',            'description': 'Prepare board-level compliance summary report',    'priority': 'low',    'status': 'completed',   'due_date': '2026-09-15', 'assignee': 'Disha'},
    {'id':10, 'title': 'Vendor Due Diligence',               'description': 'Third-party vendor compliance due diligence',      'priority': 'low',    'status': 'pending',     'due_date': '2026-11-25', 'assignee': 'Amit'},
    {'id':11, 'title': 'PMLA Training Session',              'description': 'Conduct PMLA awareness training for all staff',    'priority': 'medium', 'status': 'completed',   'due_date': '2026-09-20', 'assignee': 'Rahul'},
    {'id':12, 'title': 'Liquidity Coverage Ratio Report',    'description': 'Monthly LCR report submission to RBI',             'priority': 'high',   'status': 'overdue',     'due_date': '2026-10-20', 'assignee': 'Disha'},
]

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ''
    priority: Optional[str] = 'medium'
    status: Optional[str] = 'pending'
    due_date: Optional[str] = None
    assignee: Optional[str] = ''

@router.get('')
def get_tasks(current_user: dict = Depends(get_current_user)):
    return {
        'tasks': TASKS,
        'total': len(TASKS),
        'pending': sum(1 for t in TASKS if t['status'] == 'pending'),
        'in_progress': sum(1 for t in TASKS if t['status'] == 'in_progress'),
        'completed': sum(1 for t in TASKS if t['status'] == 'completed'),
        'overdue': sum(1 for t in TASKS if t['status'] == 'overdue'),
    }

@router.post('')
def create_task(task: TaskCreate, current_user: dict = Depends(get_current_user)):
    new_task = task.dict()
    new_task['id'] = len(TASKS) + 1
    TASKS.append(new_task)
    return {'message': 'Task created', 'task': new_task}

@router.put('/{task_id}')
def update_task(task_id: int, task: TaskCreate, current_user: dict = Depends(get_current_user)):
    for i, t in enumerate(TASKS):
        if t['id'] == task_id:
            TASKS[i].update(task.dict())
            return {'message': 'Task updated', 'task': TASKS[i]}
    return {'error': 'Task not found'}

@router.delete('/{task_id}')
def delete_task(task_id: int, current_user: dict = Depends(get_current_user)):
    for i, t in enumerate(TASKS):
        if t['id'] == task_id:
            TASKS.pop(i)
            return {'message': 'Task deleted'}
    return {'error': 'Task not found'}
