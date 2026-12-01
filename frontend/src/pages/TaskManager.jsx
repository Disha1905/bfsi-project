import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

const priorityColor = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#10b981' };
const statusColor   = { Pending: '#f59e0b', 'In Progress': '#3b82f6', Completed: '#10b981', Overdue: '#ef4444' };
const categoryColor = { KYC: '#3b82f6', AML: '#ef4444', SEBI: '#8b5cf6', RBI: '#06b6d4', PMLA: '#f97316', IRDAI: '#10b981', IT: '#94a3b8', Governance: '#6366f1', Procurement: '#84cc16' };

export default function TaskManager() {
  const [tasks, setTasks]     = useState([]);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 6;
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [filter, setFilter]   = useState('All');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/tasks/');
      const d = res.data;
      setTasks(d.tasks || []);
      setSummary({
        total:       d.total       || 0,
        pending:     d.pending     || 0,
        in_progress: d.in_progress || 0,
        completed:   d.completed   || 0,
        overdue:     d.overdue     || 0,
      });
    } catch (e) {
      setError('Failed to load tasks. Please try again.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const pageStyle = { padding: '32px', background: '#060913', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const statsRow  = { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '14px', marginBottom: '28px' };
  const statCard  = { background: '#111827', borderRadius: '12px', padding: '18px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };
  const th        = { padding: '14px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', background: '#060913', borderBottom: '1px solid #060913' };
  const td        = { padding: '14px 16px', fontSize: '13px', color: '#f8fafc', borderBottom: '1px solid #060913' };

  const statuses  = ['All', 'Pending', 'In Progress', 'Completed', 'Overdue'];
  const filtered  = filter === 'All' ? tasks : tasks.filter(t => t.status === filter);

  if (loading) return (
    <div style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: '18px', color: '#94a3b8' }}>Loading tasks...</div>
    </div>
  );

  if (error) return (
    <div style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#111827', borderRadius: '14px', padding: '40px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <div style={{ fontSize: '16px', color: '#ef4444', marginBottom: '16px' }}>{error}</div>
        <button onClick={load} style={{ padding: '10px 24px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: '#060913', color: '#111827', fontWeight: '600' }}>Retry</button>
      </div>
    </div>
  );

  return (
    <div style={pageStyle}>

      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#060913', margin: '0 0 6px 0' }}>Task Manager</h1>
          <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>Track and manage all compliance tasks and deadlines</p>
        </div>
        <button onClick={load} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: '#060913', color: '#111827', fontWeight: '600', fontSize: '13px' }}>
          Refresh
        </button>
      </div>

      <div style={statsRow}>
        {[
          { label: 'Total Tasks',  value: summary.total,       color: '#3b82f6' },
          { label: 'Pending',      value: summary.pending,     color: '#f59e0b' },
          { label: 'In Progress',  value: summary.in_progress, color: '#3b82f6' },
          { label: 'Completed',    value: summary.completed,   color: '#10b981' },
          { label: 'Overdue',      value: summary.overdue,     color: '#ef4444' },
        ].map((s, i) => (
          <div key={i} style={statCard}>
            <div style={{ fontSize: '30px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: '7px 18px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: filter === s ? '#060913' : '#060913', color: filter === s ? '#111827' : '#f8fafc' }}>
            {s} {s !== 'All' && <span style={{ marginLeft: '4px', opacity: 0.7 }}>({tasks.filter(t => t.status === s).length})</span>}
          </button>
        ))}
      </div>

      <div style={{ background: '#111827', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Title', 'Category', 'Priority', 'Due Date', 'Assigned To', 'Status'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((task, i) => (
              <tr key={task.id || i}
                style={{ background: i % 2 === 0 ? '#111827' : '#111827' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f0f9ff'}
                onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#111827' : '#111827'}>

                <td style={{ ...td, fontWeight: '600', color: '#060913', maxWidth: '220px' }}>
                  {task.title}
                </td>

                <td style={td}>
                  <span style={{ background: (categoryColor[task.category] || '#94a3b8') + '20', color: categoryColor[task.category] || '#94a3b8', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                    {task.category}
                  </span>
                </td>

                <td style={td}>
                  <span style={{ background: (priorityColor[task.priority] || '#94a3b8') + '20', color: priorityColor[task.priority] || '#94a3b8', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                    {task.priority}
                  </span>
                </td>

                <td style={{ ...td, fontWeight: '500' }}>
                  {task.due_date}
                </td>

                <td style={{ ...td, color: '#94a3b8' }}>
                  {task.assigned_to}
                </td>

                <td style={td}>
                  <span style={{ background: (statusColor[task.status] || '#94a3b8') + '20', color: statusColor[task.status] || '#94a3b8', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                    {task.status}
                  </span>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
            No tasks found for this filter.
          </div>
        )}
      </div>

      <div style={{ marginTop: '16px', fontSize: '13px', color: '#94a3b8', textAlign: 'right' }}>
        Showing {filtered.length} of {tasks.length} tasks
      </div>

    </div>
  );
}

