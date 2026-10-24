from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import psycopg2
import os
from app.utils.auth import get_current_user

router = APIRouter()

def get_db():
    return psycopg2.connect(os.getenv('DATABASE_URL'))

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: Optional[str] = 'medium'
    due_date: Optional[str] = None

@router.get('')
def get_tasks(user=Depends(get_current_user)):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT id, title, description, status, priority, due_date, created_at FROM compliance_tasks ORDER BY created_at DESC')
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [
            {
                'id': r[0], 'title': r[1], 'description': r[2],
                'status': r[3], 'priority': r[4],
                'due_date': r[5].isoformat() if r[5] else None,
                'created_at': r[6].isoformat() if r[6] else None
            }
            for r in rows
        ]
    except Exception as e:
        return []

@router.post('')
def create_task(task: TaskCreate, user=Depends(get_current_user)):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            'INSERT INTO compliance_tasks (title, description, priority, due_date, status, assigned_to) VALUES (%s, %s, %s, %s, %s, %s) RETURNING id',
            (task.title, task.description, task.priority, task.due_date, 'pending', str(user['id']))
        )
        task_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        return {'id': task_id, 'message': 'Task created successfully'}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
