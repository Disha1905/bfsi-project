import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

export default function RiskIntelligence() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/risk/dashboard');
      setData(res.data);
    } catch (e) {
      setError('Failed to load risk data. Please try again.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const page = { padding: '32px', background: '#060913', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const statsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' };
  const statCard = { background: '#111827', borderRadius: '12px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };
  const card = { background: '#111827', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '20px' };
  const riskColor = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#10b981' };

  if (loading) return (
    <div style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: '18px', color: '#94a3b8' }}>Loading risk data...</div>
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

  const summary = data?.summary || {};
  const topRisks = data?.top_risks || [];
  const categories = data?.risk_categories || [];
  const trend = data?.monthly_trend || [];
  const maxTrendVal = Math.max(...trend.map(t => (t.high || 0) + (t.medium || 0) + (t.low || 0)), 1);

  return (
    <div style={page}>

      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#060913', margin: '0 0 6px 0' }}>Risk Intelligence</h1>
          <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>XGBoost-powered risk scoring for BFSI entities</p>
        </div>
        <button onClick={load} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: '#060913', color: '#111827', fontWeight: '600', fontSize: '13px' }}>
          Refresh
        </button>
      </div>

      <div style={statsRow}>
        {[
          { label: 'Total Entities', value: summary.total_entities || 0, color: '#3b82f6' },
          { label: 'High Risk', value: summary.high_risk || 0, color: '#ef4444' },
          { label: 'Medium Risk', value: summary.medium_risk || 0, color: '#f59e0b' },
          { label: 'Low Risk', value: summary.low_risk || 0, color: '#10b981' },
        ].map((s, i) => (
          <div key={i} style={statCard}>
            <div style={{ fontSize: '32px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '6px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        <div style={card}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#060913', margin: '0 0 18px 0' }}>Top Risk Entities</h2>
          {topRisks.map((entity, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < topRisks.length - 1 ? '1px solid #060913' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = '#060913'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', fontSize: '14px', color: '#060913' }}>
                  {entity.name || 'Unknown Entity'}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>
                  {entity.type || 'Financial Institution'}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: riskColor[entity.risk_level] || '#94a3b8' }}>
                    {entity.risk_score}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>score</div>
                </div>
                <span style={{ background: (riskColor[entity.risk_level] || '#94a3b8') + '20', color: riskColor[entity.risk_level] || '#94a3b8', padding: '4px 12px', borderRadius: '10px', fontSize: '11px', fontWeight: '700', minWidth: '60px', textAlign: 'center' }}>
                  {entity.risk_level}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div style={card}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#060913', margin: '0 0 18px 0' }}>Risk by Category</h2>
          {categories.map((cat, i) => (
            <div key={i} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ fontWeight: '600', color: '#f8fafc' }}>{cat.category}</span>
                <span style={{ color: '#94a3b8' }}>{cat.count} entities</span>
              </div>
              <div style={{ height: '8px', background: '#060913', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: (cat.percentage || 0) + '%', height: '100%', background: '#3b82f6', borderRadius: '4px', transition: 'width 0.6s ease' }} />
              </div>
              <div style={{ textAlign: 'right', fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
                {cat.percentage}%
              </div>
            </div>
          ))}
        </div>

      </div>

      <div style={card}>
        <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#060913', margin: '0 0 4px 0' }}>Monthly Risk Trend</h2>
        <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 24px 0' }}>Total flagged entities per month</p>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', height: '140px', padding: '0 8px' }}>
          {trend.map((month, i) => {
            const total = (month.high || 0) + (month.medium || 0) + (month.low || 0);
            const barHeight = Math.round((total / maxTrendVal) * 120);
            const highH = Math.round(((month.high || 0) / maxTrendVal) * 120);
            const medH = Math.round(((month.medium || 0) / maxTrendVal) * 120);
            const lowH = Math.round(((month.low || 0) / maxTrendVal) * 120);
            return (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div style={{ fontSize: '12px', color: '#f8fafc', fontWeight: '700' }}>{total}</div>
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '120px', borderRadius: '6px 6px 0 0', overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: lowH + 'px', background: '#10b981', minHeight: total > 0 ? '2px' : '0' }} />
                  <div style={{ width: '100%', height: medH + 'px', background: '#f59e0b', minHeight: total > 0 ? '2px' : '0' }} />
                  <div style={{ width: '100%', height: highH + 'px', background: '#ef4444', minHeight: total > 0 ? '2px' : '0' }} />
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center', lineHeight: '1.3' }}>{month.month}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '16px' }}>
          {[['#ef4444', 'High'], ['#f59e0b', 'Medium'], ['#10b981', 'Low']].map(([color, label]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#94a3b8' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
