import { useState } from 'react';

const mockLogs = [
  { id: 1, user: 'disha2@test.com', action: 'LOGIN', resource: 'Auth System', status: 'SUCCESS', ip: '192.168.1.10', timestamp: '2024-10-24 09:01:12' },
  { id: 2, user: 'disha2@test.com', action: 'VIEW', resource: 'Dashboard', status: 'SUCCESS', ip: '192.168.1.10', timestamp: '2024-10-24 09:02:05' },
  { id: 3, user: 'admin@bfsi.com', action: 'CREATE', resource: 'Task 1042', status: 'SUCCESS', ip: '10.0.0.5', timestamp: '2024-10-24 09:15:44' },
  { id: 4, user: 'disha2@test.com', action: 'VIEW', resource: 'Circular RBI/2024/001', status: 'SUCCESS', ip: '192.168.1.10', timestamp: '2024-10-24 09:30:21' },
  { id: 5, user: 'analyst@bfsi.com', action: 'EXPORT', resource: 'Transactions Report', status: 'SUCCESS', ip: '10.0.0.8', timestamp: '2024-10-24 10:05:33' },
  { id: 6, user: 'unknown@bfsi.com', action: 'LOGIN', resource: 'Auth System', status: 'FAILED', ip: '203.0.113.5', timestamp: '2024-10-24 10:22:17' },
  { id: 7, user: 'admin@bfsi.com', action: 'UPDATE', resource: 'User Permissions', status: 'SUCCESS', ip: '10.0.0.5', timestamp: '2024-10-24 10:45:00' },
  { id: 8, user: 'disha2@test.com', action: 'TRAIN', resource: 'ML Model AnomalyDetector', status: 'SUCCESS', ip: '192.168.1.10', timestamp: '2024-10-24 11:00:10' },
  { id: 9, user: 'analyst@bfsi.com', action: 'VIEW', resource: 'Risk Dashboard', status: 'SUCCESS', ip: '10.0.0.8', timestamp: '2024-10-24 11:15:28' },
  { id: 10, user: 'unknown@ext.com', action: 'BLOCKED', resource: 'API /api/v1/admin', status: 'BLOCKED', ip: '198.51.100.9', timestamp: '2024-10-24 11:42:55' },
  { id: 11, user: 'disha2@test.com', action: 'CREATE', resource: 'Report Q3-2024', status: 'SUCCESS', ip: '192.168.1.10', timestamp: '2024-10-24 12:00:00' },
  { id: 12, user: 'admin@bfsi.com', action: 'DELETE', resource: 'Task 1038', status: 'SUCCESS', ip: '10.0.0.5', timestamp: '2024-10-24 12:30:45' },
  { id: 13, user: 'disha2@test.com', action: 'QUERY', resource: 'RAG Chat Engine', status: 'SUCCESS', ip: '192.168.1.10', timestamp: '2024-10-24 13:10:02' },
  { id: 14, user: 'analyst@bfsi.com', action: 'CLASSIFY', resource: 'NLP Engine', status: 'SUCCESS', ip: '10.0.0.8', timestamp: '2024-10-24 13:45:19' },
  { id: 15, user: 'unknown@bfsi.com', action: 'LOGIN', resource: 'Auth System', status: 'FAILED', ip: '203.0.113.5', timestamp: '2024-10-24 14:00:33' },
];

const actionColor = {
  LOGIN: '#3b82f6', VIEW: '#94a3b8', CREATE: '#10b981', UPDATE: '#f59e0b',
  DELETE: '#ef4444', EXPORT: '#8b5cf6', TRAIN: '#06b6d4', BLOCKED: '#ef4444',
  QUERY: '#3b82f6', CLASSIFY: '#8b5cf6'
};
const statusColor = { SUCCESS: '#10b981', FAILED: '#ef4444', BLOCKED: '#ef4444' };

export default function AuditTrail() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = mockLogs.filter(l => {
    const matchSearch =
      l.user.includes(search) ||
      l.action.includes(search) ||
      l.resource.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const page = { padding: '32px', background: '#060913', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const statsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' };
  const statCard = { background: '#111827', borderRadius: '12px', padding: '18px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };
  const tableWrap = { background: '#111827', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', overflow: 'hidden' };
  const th = { padding: '14px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', background: '#060913', borderBottom: '1px solid #060913' };
  const td = { padding: '14px 16px', fontSize: '13px', color: '#f8fafc', borderBottom: '1px solid #060913' };

  const success = mockLogs.filter(l => l.status === 'SUCCESS').length;
  const failed = mockLogs.filter(l => l.status === 'FAILED').length;
  const blocked = mockLogs.filter(l => l.status === 'BLOCKED').length;

  return (
    <div style={page}>
      <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#f8fafc', margin: '0 0 6px 0' }}>Audit Trail</h1>
      <p style={{ fontSize: '14px', color: '#94a3b8', margin: '0 0 24px 0' }}>Complete log of all system actions and user activities</p>

      <div style={statsRow}>
        {[
          { label: 'Total Events', value: mockLogs.length, color: '#3b82f6' },
          { label: 'Successful', value: success, color: '#10b981' },
          { label: 'Failed Attempts', value: failed, color: '#ef4444' },
          { label: 'Blocked', value: blocked, color: '#f97316' },
        ].map((s, i) => (
          <div key={i} style={statCard}>
            <div style={{ fontSize: '30px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input
          placeholder="Search user, action, resource..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: '240px', padding: '10px 16px', borderRadius: '10px', border: '1px solid #060913', fontSize: '14px', outline: 'none', background: '#111827' }}
        />
        {['All', 'SUCCESS', 'FAILED', 'BLOCKED'].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            style={{ padding: '10px 18px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: statusFilter === s ? '#060913' : '#060913', color: statusFilter === s ? '#111827' : '#f8fafc' }}
          >
            {s}
          </button>
        ))}
      </div>

      <div style={tableWrap}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Timestamp', 'User', 'Action', 'Resource', 'IP Address', 'Status'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((log, i) => (
              <tr key={log.id} style={{ background: i % 2 === 0 ? '#111827' : '#111827' }}>
                <td style={{ ...td, fontFamily: 'monospace', fontSize: '12px' }}>{log.timestamp}</td>
                <td style={td}>{log.user}</td>
                <td style={td}>
                  <span style={{ background: (actionColor[log.action] || '#94a3b8') + '20', color: actionColor[log.action] || '#94a3b8', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                    {log.action}
                  </span>
                </td>
                <td style={td}>{log.resource}</td>
                <td style={{ ...td, fontFamily: 'monospace', fontSize: '12px' }}>{log.ip}</td>
                <td style={td}>
                  <span style={{ background: statusColor[log.status] + '20', color: statusColor[log.status], padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
            No audit logs match your filter.
          </div>
        )}
      </div>
    </div>
  );
}
