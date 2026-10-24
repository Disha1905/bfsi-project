import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: 'Bearer ' + token };

        const [statsRes, tasksRes] = await Promise.all([
          axios.get('http://localhost:8000/api/v1/dashboard/stats', { headers }),
          axios.get('http://localhost:8000/api/v1/tasks', { headers })
        ]);

        setStats(statsRes.data);
        setTasks(tasksRes.data.slice(0, 5));
        setLoading(false);
      } catch (err) {
        console.error('Dashboard load failed', err);
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const cards = stats ? [
    { label: 'Total Tasks', value: stats.total_tasks ?? 0, color: '#3b82f6', border: '#2563eb' },
    { label: 'Pending Tasks', value: stats.pending_tasks ?? 0, color: '#f59e0b', border: '#d97706' },
    { label: 'Overdue Tasks', value: stats.overdue_tasks ?? 0, color: '#ef4444', border: '#dc2626' },
    { label: 'Completed Tasks', value: stats.completed_tasks ?? 0, color: '#22c55e', border: '#16a34a' },
    { label: 'Total Transactions', value: stats.total_transactions ?? 0, color: '#8b5cf6', border: '#7c3aed' },
    { label: 'Anomalies Detected', value: stats.anomaly_count ?? 0, color: '#ec4899', border: '#db2777' },
  ] : [];

  const priorityColor = (p) => {
    if (p === 'high') return '#dc2626';
    if (p === 'medium') return '#d97706';
    return '#16a34a';
  };

  const statusColor = (s) => {
    if (s === 'completed') return { bg: '#dcfce7', text: '#166534' };
    if (s === 'in_progress') return { bg: '#dbeafe', text: '#1d4ed8' };
    if (s === 'overdue') return { bg: '#fef2f2', text: '#dc2626' };
    return { bg: '#f3f4f6', text: '#374151' };
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
          Welcome back, {user?.email?.split('@')[0]} ??
        </h1>
        <p style={{ color: '#6b7280', marginTop: '4px' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <p style={{ color: '#6b7280' }}>Loading dashboard data...</p>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
            {cards.map((card, idx) => (
              <div key={idx} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', borderLeft: '4px solid ' + card.border, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>{card.label}</p>
                <p style={{ fontSize: '36px', fontWeight: 'bold', color: card.color }}>{card.value}</p>
              </div>
            ))}
          </div>

          {/* Recent Tasks */}
          <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>Recent Compliance Tasks</h2>
              <a href="/tasks" style={{ color: '#2563eb', fontSize: '14px', textDecoration: 'none' }}>View All ?</a>
            </div>
            {tasks.length === 0 ? (
              <p style={{ color: '#6b7280' }}>No tasks found.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Task</th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Priority</th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Status</th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '12px', color: '#1f2937', fontWeight: '500' }}>{task.title}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ color: priorityColor(task.priority), fontWeight: '600', textTransform: 'capitalize' }}>
                          {task.priority}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ backgroundColor: statusColor(task.status).bg, color: statusColor(task.status).text, padding: '2px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
                          {task.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '12px', color: '#6b7280', fontSize: '14px' }}>
                        {task.due_date ? new Date(task.due_date).toLocaleDateString('en-IN') : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Quick Links */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { label: 'AI Chat Q&A', href: '/chat', color: '#2563eb', desc: 'Ask compliance questions' },
              { label: 'Anomaly Monitor', href: '/anomaly', color: '#dc2626', desc: 'View flagged transactions' },
              { label: 'Risk Dashboard', href: '/risk', color: '#7c3aed', desc: 'XGBoost risk scores' },
              { label: 'Circulars', href: '/circulars', color: '#059669', desc: 'RBI, SEBI, IRDAI updates' },
            ].map((link, idx) => (
              <a key={idx} href={link.href} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', textDecoration: 'none', borderTop: '3px solid ' + link.color, display: 'block' }}>
                <p style={{ fontWeight: '600', color: link.color, marginBottom: '4px' }}>{link.label}</p>
                <p style={{ fontSize: '13px', color: '#6b7280' }}>{link.desc}</p>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
