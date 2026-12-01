import { useState } from 'react';

const events = [
  { id: 1, date: '2024-11-05', title: 'RBI Monthly Return Filing', category: 'RBI', priority: 'HIGH', status: 'Pending' },
  { id: 2, date: '2024-11-10', title: 'SEBI Insider Trading Report', category: 'SEBI', priority: 'HIGH', status: 'Pending' },
  { id: 3, date: '2024-11-15', title: 'AML Transaction Monitoring', category: 'PMLA', priority: 'MEDIUM', status: 'In Progress' },
  { id: 4, date: '2024-11-18', title: 'KYC Renewal Batch Processing', category: 'RBI', priority: 'MEDIUM', status: 'Pending' },
  { id: 5, date: '2024-11-20', title: 'IRDAI Grievance Report', category: 'IRDAI', priority: 'LOW', status: 'Pending' },
  { id: 6, date: '2024-11-25', title: 'Basel III Capital Adequacy', category: 'RBI', priority: 'HIGH', status: 'Pending' },
  { id: 7, date: '2024-11-28', title: 'SEBI Quarterly Disclosure', category: 'SEBI', priority: 'HIGH', status: 'In Progress' },
  { id: 8, date: '2024-12-01', title: 'PMLA Annual Report', category: 'PMLA', priority: 'HIGH', status: 'Pending' },
  { id: 9, date: '2024-12-05', title: 'RBI Liquidity Coverage Ratio', category: 'RBI', priority: 'MEDIUM', status: 'Pending' },
  { id: 10, date: '2024-12-10', title: 'IRDAI Product Filing Renewal', category: 'IRDAI', priority: 'MEDIUM', status: 'Pending' },
];

const priorityColor = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#10b981' };
const categoryColor = { RBI: '#3b82f6', SEBI: '#8b5cf6', PMLA: '#f59e0b', IRDAI: '#10b981' };
const statusColor = { Pending: '#f59e0b', 'In Progress': '#3b82f6', Completed: '#10b981' };

export default function ComplianceCalendar() {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'RBI', 'SEBI', 'PMLA', 'IRDAI'];
  const filtered = filter === 'All' ? events : events.filter(e => e.category === filter);

  const page = { padding: '32px', background: '#060913', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const header = { marginBottom: '28px' };
  const title = { fontSize: '28px', fontWeight: '700', color: '#060913', margin: '0 0 6px 0' };
  const subtitle = { fontSize: '14px', color: '#94a3b8', margin: 0 };
  const filterRow = { display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' };
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px' };
  const card = { background: '#111827', borderRadius: '14px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', borderLeft: '4px solid', transition: 'box-shadow 0.2s' };
  const statsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' };
  const statCard = { background: '#111827', borderRadius: '12px', padding: '18px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };

  const counts = { total: events.length, high: events.filter(e => e.priority === 'HIGH').length, pending: events.filter(e => e.status === 'Pending').length, inProgress: events.filter(e => e.status === 'In Progress').length };

  return (
    <div style={page}>
      <div style={header}>
        <h1 style={title}>Compliance Calendar</h1>
        <p style={subtitle}>Upcoming regulatory deadlines and compliance events</p>
      </div>

      <div style={statsRow}>
        {[
          { label: 'Total Events', value: counts.total, color: '#3b82f6' },
          { label: 'High Priority', value: counts.high, color: '#ef4444' },
          { label: 'Pending', value: counts.pending, color: '#f59e0b' },
          { label: 'In Progress', value: counts.inProgress, color: '#8b5cf6' },
        ].map((s, i) => (
          <div key={i} style={statCard}>
            <div style={{ fontSize: '32px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={filterRow}>
        <span style={{ fontSize: '14px', color: '#94a3b8', alignSelf: 'center', marginRight: '4px' }}>Filter by:</span>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} style={{ padding: '7px 18px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: filter === cat ? '#060913' : '#060913', color: filter === cat ? '#111827' : '#f8fafc', transition: 'all 0.2s' }}>
            {cat}
          </button>
        ))}
      </div>

      <div style={grid}>
        {filtered.map(ev => (
          <div key={ev.id} style={{ ...card, borderLeftColor: categoryColor[ev.category] }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <span style={{ background: categoryColor[ev.category] + '20', color: categoryColor[ev.category], fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '12px' }}>{ev.category}</span>
              <span style={{ background: priorityColor[ev.priority] + '20', color: priorityColor[ev.priority], fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '12px' }}>{ev.priority}</span>
            </div>
            <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#060913', margin: '0 0 10px 0', lineHeight: '1.4' }}>{ev.title}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                <span style={{ marginRight: '4px' }}>Due:</span>
                <span style={{ fontWeight: '600', color: '#060913' }}>{new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <span style={{ background: statusColor[ev.status] + '20', color: statusColor[ev.status], fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '12px' }}>{ev.status}</span>
            </div>
            <div style={{ marginTop: '14px', background: '#060913', borderRadius: '8px', padding: '8px 12px', fontSize: '12px', color: '#94a3b8' }}>
              {Math.ceil((new Date(ev.date) - new Date()) / (1000 * 60 * 60 * 24))} days remaining
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
