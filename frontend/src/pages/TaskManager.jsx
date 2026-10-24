import React, { useState, useEffect } from 'react';
import axios from 'axios';

const priorityColor = (p) => p === 'high' ? '#dc2626' : p === 'medium' ? '#d97706' : '#16a34a';
const statusStyle   = (s) => {
  if (s === 'completed')  return { bg: '#dcfce7', text: '#166534' };
  if (s === 'in_progress') return { bg: '#dbeafe', text: '#1d4ed8' };
  if (s === 'overdue')    return { bg: '#fef2f2', text: '#dc2626' };
  return { bg: '#f3f4f6', text: '#374151' };
};

export default function TaskManager() {
  const [tasks, setTasks]         = useState([]);
  const [counts, setCounts]       = useState({});
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [filter, setFilter]       = useState('all');
  const [newTask, setNewTask]     = useState({ title: '', description: '', priority: 'medium', due_date: '' });

  const load = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/api/v1/tasks', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setTasks(res.data.tasks || []);
      setCounts({ total: res.data.total, pending: res.data.pending, in_progress: res.data.in_progress, completed: res.data.completed, overdue: res.data.overdue });
    } catch (e) {
      console.error('Tasks load failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8000/api/v1/tasks', newTask, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setNewTask({ title: '', description: '', priority: 'medium', due_date: '' });
      setShowForm(false);
      load();
    } catch (e) {
      console.error('Create task failed', e);
    }
  };

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  return (
    <div style={{ padding: '24px', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>Compliance Task Manager</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>Track and manage all regulatory compliance tasks</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 20px', backgroundColor: '#1d4ed8', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
          + New Task
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total',       value: counts.total,       color: '#1d4ed8' },
          { label: 'Pending',     value: counts.pending,     color: '#d97706' },
          { label: 'In Progress', value: counts.in_progress, color: '#7c3aed' },
          { label: 'Completed',   value: counts.completed,   color: '#16a34a' },
        ].map((c, i) => (
          <div key={i} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '10px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <p style={{ fontSize: '28px', fontWeight: 'bold', color: c.color, margin: 0 }}>{c.value ?? 0}</p>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0', textTransform: 'uppercase' }}>{c.label}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '16px' }}>Create New Task</h3>
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input required placeholder="Task title" value={newTask.title}
              onChange={e => setNewTask({...newTask, title: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', gridColumn: '1/-1' }} />
            <input placeholder="Description" value={newTask.description}
              onChange={e => setNewTask({...newTask, description: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', gridColumn: '1/-1' }} />
            <select value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px' }}>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            <input type="date" value={newTask.due_date}
              onChange={e => setNewTask({...newTask, due_date: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px' }} />
            <div style={{ gridColumn: '1/-1', display: 'flex', gap: '8px' }}>
              <button type="submit" style={{ padding: '10px 24px', backgroundColor: '#1d4ed8', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Create Task</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ padding: '10px 24px', backgroundColor: '#f1f5f9', color: '#374151', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {['all','pending','in_progress','completed','overdue'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 14px', borderRadius: '16px', border: 'none', cursor: 'pointer',
            backgroundColor: filter === f ? '#1d4ed8' : 'white',
            color: filter === f ? 'white' : '#374151',
            fontSize: '13px', fontWeight: filter === f ? 600 : 400,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>{f.replace('_',' ')}</button>
        ))}
      </div>

      {loading && <p style={{ color: '#64748b' }}>Loading tasks...</p>}

      {!loading && (
        <div style={{ backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9' }}>
                {['Task','Description','Priority','Status','Due Date','Assignee'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: '#475569', textTransform: 'uppercase', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1e293b', fontSize: '14px', maxWidth: '200px' }}>{t.title}</td>
                  <td style={{ padding: '14px 16px', color: '#64748b', fontSize: '13px', maxWidth: '250px' }}>{t.description}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ color: priorityColor(t.priority), fontWeight: 700, fontSize: '12px', textTransform: 'capitalize' }}>{t.priority}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ backgroundColor: statusStyle(t.status).bg, color: statusStyle(t.status).text, padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                      {t.status && t.status.replace('_',' ')}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#64748b', fontSize: '13px', whiteSpace: 'nowrap' }}>{t.due_date || 'N/A'}</td>
                  <td style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>{t.assignee || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
