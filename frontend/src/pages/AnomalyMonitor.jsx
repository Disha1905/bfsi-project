import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

export default function AnomalyMonitor() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/transactions/scored');
      setData(res.data);
    } catch (e) {
      setError('Failed to load transactions. Please try again.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const page = { padding: '32px', background: '#060913', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const statsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' };
  const statCard = { background: '#111827', borderRadius: '12px', padding: '18px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };
  const tableWrap = { background: '#111827', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', overflow: 'hidden' };
  const th = { padding: '14px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', background: '#060913', borderBottom: '1px solid #060913' };
  const td = { padding: '14px 16px', fontSize: '13px', color: '#f8fafc', borderBottom: '1px solid #060913' };

  if (loading) return <div style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ fontSize: '18px', color: '#94a3b8' }}>Loading transactions...</div></div>;

  if (error) return (
    <div style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#111827', borderRadius: '14px', padding: '40px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <div style={{ fontSize: '16px', color: '#ef4444', marginBottom: '16px' }}>{error}</div>
        <button onClick={load} style={{ padding: '10px 24px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: '#060913', color: '#111827', fontWeight: '600' }}>Retry</button>
      </div>
    </div>
  );

  const transactions = data?.transactions || [];
  const total = data?.total || 0;
  const anomalies = data?.anomalies || 0;
  const safe = data?.safe || 0;

  return (
    <div style={page}>
      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#060913', margin: '0 0 6px 0' }}>Anomaly Monitor</h1>
          <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>Real-time transaction anomaly detection using IsolationForest ML model</p>
        </div>
        <button onClick={load} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: '#060913', color: '#111827', fontWeight: '600', fontSize: '13px' }}>Refresh</button>
      </div>

      <div style={statsRow}>
        {[
          { label: 'Total Transactions', value: total, color: '#3b82f6' },
          { label: 'Anomalies Detected', value: anomalies, color: '#ef4444' },
          { label: 'Safe Transactions', value: safe, color: '#10b981' },
          { label: 'Anomaly Rate', value: total > 0 ? (anomalies / total * 100).toFixed(1) + '%' : '0%', color: '#f59e0b' },
        ].map((s, i) => (
          <div key={i} style={statCard}>
            <div style={{ fontSize: '30px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={tableWrap}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>{['ID', 'Amount', 'Type', 'Entity', 'Anomaly Score', 'Risk Level', 'Status'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {transactions.map((tx, i) => {
              const isAnomaly = tx.is_anomaly || tx.anomaly_score > 0.7;
              const riskColor = isAnomaly ? '#ef4444' : tx.anomaly_score > 0.4 ? '#f59e0b' : '#10b981';
              const riskLabel = isAnomaly ? 'HIGH' : tx.anomaly_score > 0.4 ? 'MEDIUM' : 'LOW';
              return (
                <tr key={tx.id || i} style={{ background: i % 2 === 0 ? '#111827' : '#111827', cursor: 'default' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f0f9ff'}
                  onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#111827' : '#111827'}>
                  <td style={{ ...td, fontFamily: 'monospace', fontSize: '12px' }}>{tx.id || ('TXN' + String(i + 1).padStart(4, '0'))}</td>
                  <td style={{ ...td, fontWeight: '600' }}>Rs {(tx.amount || 0).toLocaleString('en-IN')}</td>
                  <td style={td}>{tx.type || 'Transfer'}</td>
                  <td style={td}>{tx.entity || tx.sender || 'Unknown'}</td>
                  <td style={td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ flex: 1, height: '6px', background: '#060913', borderRadius: '3px' }}>
                        <div style={{ width: ((tx.anomaly_score || 0) * 100) + '%', height: '100%', background: riskColor, borderRadius: '3px' }} />
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: riskColor }}>{((tx.anomaly_score || 0) * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td style={td}><span style={{ background: riskColor + '20', color: riskColor, padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>{riskLabel}</span></td>
                  <td style={td}><span style={{ background: isAnomaly ? '#16203220' : '#16203220', color: isAnomaly ? '#ef4444' : '#10b981', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>{isAnomaly ? 'ANOMALY' : 'SAFE'}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {transactions.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No transactions found.</div>}
      </div>
    </div>
  );
}
