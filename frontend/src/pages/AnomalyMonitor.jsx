import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AnomalyMonitor() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [filter, setFilter]   = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8000/api/v1/transactions/scored', {
          headers: { Authorization: 'Bearer ' + token }
        });
        setData(res.data);
      } catch (e) {
        setError('Could not load transaction data. Is the ML model trained?');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const txns = data?.transactions || [];
  const filtered = filter === 'All' ? txns
    : filter === 'Anomaly' ? txns.filter(t => t.is_anomaly)
    : txns.filter(t => !t.is_anomaly);

  const riskColor = (r) => r === 'HIGH' ? '#dc2626' : r === 'MEDIUM' ? '#d97706' : '#16a34a';

  return (
    <div style={{ padding: '24px', backgroundColor: '#f8fafc', minHeight: '100vh' }}>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b' }}>🔍 AI Anomaly Monitor</h1>
        <p style={{ color: '#64748b', marginTop: '4px' }}>Powered by Isolation Forest — real-time transaction analysis</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Transactions', value: data?.total     ?? 0, color: '#1d4ed8', border: '#3b82f6' },
          { label: 'Anomalies Detected', value: data?.anomalies ?? 0, color: '#dc2626', border: '#ef4444' },
          { label: 'Safe Transactions',  value: data?.safe      ?? 0, color: '#16a34a', border: '#22c55e' },
        ].map((c, i) => (
          <div key={i} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', borderLeft: '4px solid ' + c.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <p style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>{c.label}</p>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {['All','Anomaly','Normal'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 16px', borderRadius: '16px', border: 'none', cursor: 'pointer',
            backgroundColor: filter === f ? '#dc2626' : 'white',
            color: filter === f ? 'white' : '#374151',
            fontWeight: filter === f ? '600' : '400',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>{f}</button>
        ))}
      </div>

      {loading && <p style={{ color: '#64748b' }}>Loading transactions...</p>}
      {error   && <p style={{ color: '#dc2626' }}>{error}</p>}

      {/* Table */}
      {!loading && !error && (
        <div style={{ backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9' }}>
                {['Transaction ID','Entity','Type','Amount (INR)','Date','Risk Level','Status'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: '#475569', textTransform: 'uppercase', fontWeight: '600' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: t.is_anomaly ? '#fff5f5' : 'white' }}>
                  <td style={{ padding: '12px 16px', fontWeight: '600', color: '#1e293b', fontSize: '13px' }}>{t.transaction_id}</td>
                  <td style={{ padding: '12px 16px', color: '#475569', fontSize: '13px' }}>{t.entity}</td>
                  <td style={{ padding: '12px 16px', color: '#475569', fontSize: '13px' }}>{t.type}</td>
                  <td style={{ padding: '12px 16px', color: '#1e293b', fontSize: '13px', fontWeight: '500' }}>
                    {t.amount?.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '12px 16px', color: '#64748b', fontSize: '13px' }}>{t.date}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ color: riskColor(t.risk_level), fontWeight: '700', fontSize: '12px' }}>{t.risk_level}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      backgroundColor: t.is_anomaly ? '#fef2f2' : '#f0fdf4',
                      color: t.is_anomaly ? '#dc2626' : '#16a34a',
                      padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600'
                    }}>{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
