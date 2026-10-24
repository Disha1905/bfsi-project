import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TaskManager = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', due_date: '' });
  const [saving, setSaving] = useState(false);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/api/v1/tasks', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setTasks(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
      setLoading(false);
    }
  };

  const createTask = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8000/api/v1/tasks', form, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setForm({ title: '', description: '', priority: 'medium', due_date: '' });
      setShowForm(false);
      setSaving(false);
      fetchTasks();
    } catch (err) {
      console.error('Failed to create task', err);
      setSaving(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const priorityColor = (p) => {
    if (p === 'high') return { bg: '#fef2f2', text: '#dc2626' };
    if (p === 'medium') return { bg: '#fffbeb', text: '#d97706' };
    return { bg: '#f0fdf4', text: '#16a34a' };
  };

  const statusColor = (s) => {
    if (s === 'completed') return { bg: '#dcfce7', text: '#166534' };
    if (s === 'in_progress') return { bg: '#dbeafe', text: '#1d4ed8' };
    if (s === 'overdue') return { bg: '#fef2f2', text: '#dc2626' };
    return { bg: '#f3f4f6', text: '#374151' };
  };

  const counts = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>Compliance Task Manager</h1>
          <p style={{ color: '#6b7280' }}>Track and manage all regulatory compliance tasks</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          style={{ backgroundColor: '#2563eb', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>
          + New Task
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total', value: counts.total, color: '#3b82f6' },
          { label: 'Pending', value: counts.pending, color: '#f59e0b' },
          { label: 'In Progress', value: counts.in_progress, color: '#8b5cf6' },
          { label: 'Completed', value: counts.completed, color: '#22c55e' },
        ].map((s, i) => (
          <div key={i} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <p style={{ fontSize: '28px', fontWeight: 'bold', color: s.color }}>{s.value}</p>
            <p style={{ fontSize: '13px', color: '#6b7280' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Create Form */}
      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>Create New Task</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <input placeholder="Task title *" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
            <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
            <input placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
            <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}
              style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>
          <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
            <button onClick={createTask} disabled={saving || !form.title}
              style={{ backgroundColor: '#2563eb', color: 'white', padding: '10px 24px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
              {saving ? 'Saving...' : 'Create Task'}
            </button>
            <button onClick={() => setShowForm(false)}
              style={{ backgroundColor: '#e5e7eb', color: '#374151', padding: '10px 24px', borderRadius: '6px', border: 'none', cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Tasks Table */}
      {loading ? (
        <div style={{ backgroundColor: 'white', padding: '48px', borderRadius: '8px', textAlign: 'center' }}>
          <p style={{ color: '#6b7280' }}>Loading tasks...</p>
        </div>
      ) : (
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f9fafb' }}>
              <tr>
                {['Task', 'Description', 'Priority', 'Status', 'Due Date'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', fontWeight: '600' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task.id} style={{ borderTop: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px', fontWeight: '600', color: '#1f2937' }}>{task.title}</td>
                  <td style={{ padding: '14px 16px', color: '#6b7280', fontSize: '14px', maxWidth: '250px' }}>{task.description || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ ...priorityColor(task.priority), padding: '3px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
                      {task.priority}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ backgroundColor: statusColor(task.status).bg, color: statusColor(task.status).text, padding: '3px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: '600' }}>
                      {task.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#6b7280', fontSize: '14px' }}>
                    {task.due_date ? new Date(task.due_date).toLocaleDateString('en-IN') : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TaskManager;
