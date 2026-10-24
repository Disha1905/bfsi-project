import { useState } from 'react';

const reportTypes = [
  { id: 1, name: 'Monthly Compliance Summary', category: 'Compliance', frequency: 'Monthly', lastGenerated: '2024-10-01', status: 'Ready', size: '2.4 MB' },
  { id: 2, name: 'AML Transaction Report', category: 'AML', frequency: 'Weekly', lastGenerated: '2024-10-20', status: 'Ready', size: '5.1 MB' },
  { id: 3, name: 'KYC Renewal Status', category: 'KYC', frequency: 'Monthly', lastGenerated: '2024-10-15', status: 'Ready', size: '1.8 MB' },
  { id: 4, name: 'Risk Scoring Summary', category: 'Risk', frequency: 'Quarterly', lastGenerated: '2024-10-01', status: 'Ready', size: '3.2 MB' },
  { id: 5, name: 'Anomaly Detection Report', category: 'Fraud', frequency: 'Daily', lastGenerated: '2024-10-24', status: 'Ready', size: '890 KB' },
  { id: 6, name: 'Regulatory Circular Tracker', category: 'Compliance', frequency: 'Weekly', lastGenerated: '2024-10-22', status: 'Ready', size: '1.2 MB' },
  { id: 7, name: 'Basel III Capital Report', category: 'Risk', frequency: 'Quarterly', lastGenerated: '2024-09-30', status: 'Outdated', size: '4.5 MB' },
  { id: 8, name: 'Audit Trail Export', category: 'Audit', frequency: 'On-Demand', lastGenerated: '2024-10-18', status: 'Ready', size: '6.7 MB' },
  { id: 9, name: 'NLP Clause Analysis', category: 'AI', frequency: 'Monthly', lastGenerated: '2024-10-10', status: 'Ready', size: '2.0 MB' },
  { id: 10, name: 'SEBI Disclosure Report', category: 'Compliance', frequency: 'Quarterly', lastGenerated: '2024-09-30', status: 'Outdated', size: '3.8 MB' },
];

const catColor = { Compliance: '#3b82f6', AML: '#ef4444', KYC: '#8b5cf6', Risk: '#f59e0b', Fraud: '#f97316', Audit: '#64748b', AI: '#06b6d4' };
const statusColor = { Ready: '#10b981', Outdated: '#f59e0b', Generating: '#3b82f6' };

export default function Reports() {
  const [generating, setGenerating] = useState(null);
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'Compliance', 'AML', 'KYC', 'Risk', 'Fraud', 'Audit', 'AI'];

  const filtered = filter === 'All' ? reportTypes : reportTypes.filter(r => r.category === filter);

  const handleGenerate = (id) => {
    setGenerating(id);
    setTimeout(() => setGenerating(null), 2500);
  };

  const page = { padding: '32px', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const statsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' };
  const statCard = { background: '#fff', borderRadius: '12px', padding: '18px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '18px' };
  const card = { background: '#fff', borderRadius: '14px', padding: '22px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', display: 'flex', flexDirection: 'column', gap: '12px' };

  return (
    <div style={page}>
      <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: '0 0 6px 0' }}>Reports</h1>
      <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 24px 0' }}>Generate, download and manage compliance reports</p>

      <div style={statsRow}>
        {[
          { label: 'Total Reports', value: reportTypes.length, color: '#3b82f6' },
          { label: 'Ready', value: reportTypes.filter(r => r.status === 'Ready').length, color: '#10b981' },
          { label: 'Outdated', value: reportTypes.filter(r => r.status === 'Outdated').length, color: '#f59e0b' },
          { label: 'Categories', value: categories.length - 1, color: '#8b5cf6' },
        ].map((s, i) => (
          <div key={i} style={statCard}>
            <div style={{ fontSize: '30px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} style={{ padding: '7px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: filter === cat ? '#1e293b' : '#e2e8f0', color: filter === cat ? '#fff' : '#475569' }}>
            {cat}
          </button>
        ))}
      </div>

      <div style={grid}>
        {filtered.map(report => (
          <div key={report.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ background: (catColor[report.category] || '#64748b') + '20', color: catColor[report.category] || '#64748b', fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '12px' }}>{report.category}</span>
              <span style={{ background: statusColor[report.status] + '20', color: statusColor[report.status], fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '12px' }}>{report.status}</span>
            </div>
            <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', margin: 0, lineHeight: '1.4' }}>{report.name}</h3>
            <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
              <span>Frequency: <strong style={{ color: '#475569' }}>{report.frequency}</strong></span>
              <span>Size: <strong style={{ color: '#475569' }}>{report.size}</strong></span>
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>Last generated: {report.lastGenerated}</div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button onClick={() => handleGenerate(report.id)} disabled={generating === report.id} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', cursor: generating === report.id ? 'not-allowed' : 'pointer', background: generating === report.id ? '#94a3b8' : '#1e293b', color: '#fff', fontWeight: '600', fontSize: '13px' }}>
                {generating === report.id ? 'Generating...' : 'Generate'}
              </button>
              <button style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1.5px solid #e2e8f0', cursor: 'pointer', background: '#fff', color: '#1e293b', fontWeight: '600', fontSize: '13px' }}>
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
