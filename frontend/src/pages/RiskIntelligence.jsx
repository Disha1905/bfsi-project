import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function RiskIntelligence() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8000/api/v1/risk/dashboard', {
          headers: { Authorization: 'Bearer ' + token }
        });
        setData(res.data);
      } catch (e) {
        setError('Failed to load risk data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const riskColor = (level) => level === 'HIGH' ? '#dc2626' : level === 'MEDIUM' ? '#d97706' : '#16a34a';
  const riskBg    = (level) => level === 'HIGH' ? '#fef2f2' : level === 'MEDIUM' ? '#fffbeb' : '#f0fdf4';
  const barColor  = (score) => score > 0.7 ? '#dc2626' : score > 0.4 ? '#f59e0b' : '#22c55e';
  const trendLabel = (t) => t === 'increasing' ? 'Increasing' : t === 'decreasing' ? 'Decreasing' : 'Stable';
  const trendColor = (t) => t === 'increasing' ? '#dc2626' : t === 'decreasing' ? '#16a34a' : '#64748b';

  const s = data?.summary;

  return (
    <div style={{ padding: '24px', backgroundColor: '#f8fafc', minHeight: '100vh' }}>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b' }}>Risk Intelligence</h1>
        <p style={{ color: '#64748b', marginTop: '4px' }}>XGBoost-powered compliance risk scoring</p>
      </div>

      {loading && <p style={{ color: '#64748b' }}>Loading risk data...</p>}
      {error   && <p style={{ color: '#dc2626' }}>{error}</p>}

      {!loading && !error && data && s && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
            {[
              { label: 'Total Entities', value: s.total_entities, color: '#1d4ed8', border: '#3b82f6' },
              { label: 'High Risk',      value: s.high_risk,      color: '#dc2626', border: '#ef4444' },
              { label: 'Medium Risk',    value: s.medium_risk,    color: '#d97706', border: '#f59e0b' },
              { label: 'Low Risk',       value: s.low_risk,       color: '#16a34a', border: '#22c55e' },
            ].map((c, i) => (
              <div key={i} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', borderLeft: '4px solid ' + c.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <p style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>{c.label}</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: c.color }}>{c.value}</p>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>

            <div style={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>Entity Risk Scores</h2>
              {(data.top_risks || []).map((e, i) => (
                <div key={i} style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '500', color: '#1e293b' }}>{e.entity}</span>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>{(e.risk_score * 100).toFixed(0)}%</span>
                      <span style={{ fontSize: '11px', fontWeight: '700', color: riskColor(e.risk_level), backgroundColor: riskBg(e.risk_level), padding: '1px 8px', borderRadius: '8px' }}>
                        {e.risk_level}
                      </span>
                    </div>
                  </div>
                  <div style={{ backgroundColor: '#f1f5f9', borderRadius: '4px', height: '6px' }}>
                    <div style={{ width: (e.risk_score * 100) + '%', height: '6px', backgroundColor: barColor(e.risk_score), borderRadius: '4px' }} />
                  </div>
                  <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{e.primary_factor}</p>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>Risk Categories</h2>
              {(data.risk_categories || []).map((cat, i) => (
                <div key={i} style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', color: '#334155' }}>{cat.category}</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: barColor(cat.score) }}>
                      {(cat.score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div style={{ backgroundColor: '#f1f5f9', borderRadius: '4px', height: '8px' }}>
                    <div style={{ width: (cat.score * 100) + '%', height: '8px', backgroundColor: barColor(cat.score), borderRadius: '4px' }} />
                  </div>
                  <p style={{ fontSize: '11px', color: trendColor(cat.trend), marginTop: '2px' }}>
                    {trendLabel(cat.trend)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>Monthly Risk Trend</h2>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', height: '120px' }}>
              {(data.monthly_trend || []).map((m, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '11px', color: barColor(m.avg_score), fontWeight: '600' }}>
                    {(m.avg_score * 100).toFixed(0)}%
                  </span>
                  <div style={{ width: '100%', backgroundColor: barColor(m.avg_score), borderRadius: '4px 4px 0 0', height: (m.avg_score * 140) + 'px' }} />
                  <span style={{ fontSize: '10px', color: '#94a3b8', textAlign: 'center' }}>
                    {m.month.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
