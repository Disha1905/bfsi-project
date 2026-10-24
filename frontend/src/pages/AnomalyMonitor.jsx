import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, CheckCircle } from 'lucide-react';

const AnomalyMonitor = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total: 0, anomalies: 0, safe: 0 });

  useEffect(() => {
    const fetchAnomalies = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8000/api/v1/transactions/scored', {
          headers: { Authorization: 'Bearer ' + token }
        });
        const data = res.data;
        setTransactions(data);
        setStats({
          total: data.length,
          anomalies: data.filter(t => t.is_anomaly).length,
          safe: data.filter(t => !t.is_anomaly).length
        });
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch anomalies', err);
        setError('Could not load transaction data.');
        setLoading(false);
      }
    };
    fetchAnomalies();
  }, []);

  return (
    <div style={{ padding: '24px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', color: '#1f2937' }}>AI Anomaly Monitor</h1>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>Powered by Isolation Forest - real-time transaction analysis</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #3b82f6', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Total Transactions</p>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>{stats.total}</p>
        </div>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #ef4444', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Anomalies Detected</p>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#dc2626' }}>{stats.anomalies}</p>
        </div>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #22c55e', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Safe Transactions</p>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#16a34a' }}>{stats.safe}</p>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px', backgroundColor: 'white', borderRadius: '8px' }}>
          <p style={{ color: '#6b7280' }}>Analyzing transactions with AI...</p>
        </div>
      ) : error ? (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '16px', borderRadius: '8px', color: '#dc2626' }}>{error}</div>
      ) : (
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f9fafb' }}>
              <tr>
                <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>ID</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Amount</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Type</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>AI Score</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Risk Flags</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx, idx) => (
                <tr key={tx.id} style={{ backgroundColor: tx.is_anomaly ? '#fef2f2' : 'white', borderTop: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '16px 24px', fontWeight: '500', color: '#1f2937' }}>#{tx.id}</td>
                  <td style={{ padding: '16px 24px', color: '#374151' }}>Rs.{tx.amount.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
                      {tx.transaction_type}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '96px', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '8px' }}>
                        <div style={{ height: '8px', borderRadius: '9999px', backgroundColor: tx.anomaly_score > 0.8 ? '#ef4444' : '#22c55e', width: (tx.anomaly_score * 100) + '%' }} />
                      </div>
                      <span style={{ fontSize: '14px', color: '#4b5563' }}>{(tx.anomaly_score * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    {tx.is_anomaly ? (
                      <span style={{ color: '#dc2626', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ShieldAlert size={16} /> Anomaly
                      </span>
                    ) : (
                      <span style={{ color: '#16a34a', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle size={16} /> Safe
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {tx.explanations.map((exp, i) => (
                        <span key={i} style={{ fontSize: '11px', backgroundColor: '#fef9c3', color: '#92400e', padding: '2px 6px', borderRadius: '4px' }}>
                          {exp}
                        </span>
                      ))}
                    </div>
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

export default AnomalyMonitor;
