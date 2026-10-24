import { useState } from 'react';

const users = [
  { id: 1, name: 'Disha Sharma', email: 'disha2@test.com', role: 'Admin', status: 'Active', lastLogin: '2024-10-24 09:01', joined: '2024-08-01' },
  { id: 2, name: 'Raj Mehta', email: 'analyst@bfsi.com', role: 'Analyst', status: 'Active', lastLogin: '2024-10-24 10:05', joined: '2024-08-15' },
  { id: 3, name: 'Priya Nair', email: 'admin@bfsi.com', role: 'Admin', status: 'Active', lastLogin: '2024-10-23 16:30', joined: '2024-07-20' },
  { id: 4, name: 'Karan Patel', email: 'compliance@bfsi.com', role: 'Compliance Officer', status: 'Inactive', lastLogin: '2024-10-15 11:00', joined: '2024-09-01' },
  { id: 5, name: 'Sneha Gupta', email: 'risk@bfsi.com', role: 'Risk Manager', status: 'Active', lastLogin: '2024-10-22 14:45', joined: '2024-09-10' },
];

const systemStatus = [
  { service: 'FastAPI Backend', status: 'Healthy', uptime: '99.8%', port: 8000, color: '#10b981' },
  { service: 'PostgreSQL', status: 'Healthy', uptime: '99.9%', port: 5432, color: '#10b981' },
  { service: 'MongoDB', status: 'Healthy', uptime: '99.7%', port: 27017, color: '#10b981' },
  { service: 'Redis Cache', status: 'Healthy', uptime: '100%', port: 6379, color: '#10b981' },
  { service: 'Ollama (LLM)', status: 'Healthy', uptime: '98.2%', port: 11434, color: '#10b981' },
  { service: 'Node.js Service', status: 'Healthy', uptime: '99.5%', port: 4000, color: '#10b981' },
];

const roleColor = { Admin: '#ef4444', Analyst: '#3b82f6', 'Compliance Officer': '#8b5cf6', 'Risk Manager': '#f59e0b' };
const statusColor = { Active: '#10b981', Inactive: '#94a3b8' };

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('users');
  const [search, setSearch] = useState('');

  const filtered = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.includes(search) || u.role.toLowerCase().includes(search.toLowerCase()));

  const page = { padding: '32px', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const card = { background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '20px' };
  const th = { padding: '13px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' };
  const td = { padding: '14px 16px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9' };
  const tabBtn = (active) => ({ padding: '10px 22px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px', background: active ? '#1e293b' : '#e2e8f0', color: active ? '#fff' : '#475569' });
  const statsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' };
  const statCard = { background: '#fff', borderRadius: '12px', padding: '18px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };

  return (
    <div style={page}>
      <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: '0 0 6px 0' }}>Admin Panel</h1>
      <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 24px 0' }}>Manage users, monitor system health, and configure platform settings</p>

      <div style={statsRow}>
        {[
          { label: 'Total Users', value: users.length, color: '#3b82f6' },
          { label: 'Active Users', value: users.filter(u => u.status === 'Active').length, color: '#10b981' },
          { label: 'Admins', value: users.filter(u => u.role === 'Admin').length, color: '#ef4444' },
          { label: 'Services Online', value: systemStatus.length, color: '#8b5cf6' },
        ].map((s, i) => (
          <div key={i} style={statCard}>
            <div style={{ fontSize: '30px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {[['users', 'User Management'], ['system', 'System Health'], ['settings', 'Settings']].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={tabBtn(activeTab === key)}>{label}</button>
        ))}
      </div>

      {activeTab === 'users' && (
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', margin: 0 }}>Platform Users</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '9px 14px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '13px', outline: 'none', width: '200px' }} />
              <button style={{ padding: '9px 18px', borderRadius: '9px', border: 'none', cursor: 'pointer', background: '#1e293b', color: '#fff', fontWeight: '600', fontSize: '13px' }}>+ Invite User</button>
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{['Name', 'Email', 'Role', 'Status', 'Last Login', 'Joined', 'Actions'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <tr key={u.id} style={{ background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                    <td style={{ ...td, fontWeight: '600', color: '#1e293b' }}>{u.name}</td>
                    <td style={td}>{u.email}</td>
                    <td style={td}><span style={{ background: (roleColor[u.role] || '#64748b') + '20', color: roleColor[u.role] || '#64748b', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>{u.role}</span></td>
                    <td style={td}><span style={{ background: statusColor[u.status] + '20', color: statusColor[u.status], padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>{u.status}</span></td>
                    <td style={{ ...td, fontSize: '12px', color: '#94a3b8' }}>{u.lastLogin}</td>
                    <td style={{ ...td, fontSize: '12px', color: '#94a3b8' }}>{u.joined}</td>
                    <td style={td}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button style={{ padding: '5px 10px', fontSize: '11px', borderRadius: '6px', border: '1px solid #e2e8f0', cursor: 'pointer', background: '#fff', color: '#475569', fontWeight: '600' }}>Edit</button>
                        <button style={{ padding: '5px 10px', fontSize: '11px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: '#fee2e2', color: '#dc2626', fontWeight: '600' }}>Disable</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'system' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {systemStatus.map((svc, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: '14px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: svc.color, flexShrink: 0, boxShadow: '0 0 8px ' + svc.color }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>{svc.service}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Port {svc.port} - Uptime {svc.uptime}</div>
                </div>
                <span style={{ background: svc.color + '20', color: svc.color, fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '10px' }}>{svc.status}</span>
              </div>
            ))}
          </div>
          <div style={{ ...card, marginTop: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', margin: '0 0 16px 0' }}>Platform Information</h3>
            {[
              ['Platform', 'BFSI Compliance Intelligence Platform'],
              ['Version', '1.0.0'],
              ['Environment', 'Development'],
              ['FastAPI', 'http://localhost:8000'],
              ['Node.js', 'http://localhost:4000'],
              ['React Dev', 'http://localhost:3001'],
              ['AI Model', 'Llama3 via Ollama'],
              ['ML Models', 'IsolationForest + XGBoost'],
            ].map(([key, val]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                <span style={{ color: '#64748b', fontWeight: '600' }}>{key}</span>
                <span style={{ color: '#1e293b' }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div style={card}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', margin: '0 0 20px 0' }}>Platform Settings</h3>
          {[
            { label: 'Email Notifications', desc: 'Send email alerts for compliance deadlines', enabled: true },
            { label: 'Anomaly Auto-Alert', desc: 'Automatically flag transactions above risk threshold', enabled: true },
            { label: 'ML Model Auto-Retrain', desc: 'Retrain models weekly with new transaction data', enabled: false },
            { label: 'Audit Logging', desc: 'Log all user actions and API calls', enabled: true },
            { label: 'Two-Factor Authentication', desc: 'Require 2FA for all admin accounts', enabled: false },
          ].map((setting, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>{setting.label}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>{setting.desc}</div>
              </div>
              <div style={{ width: '48px', height: '26px', borderRadius: '13px', background: setting.enabled ? '#10b981' : '#e2e8f0', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: setting.enabled ? '25px' : '3px', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
              </div>
            </div>
          ))}
          <button style={{ marginTop: '20px', padding: '12px 28px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: '#1e293b', color: '#fff', fontWeight: '700', fontSize: '14px' }}>Save Settings</button>
        </div>
      )}
    </div>
  );
}
