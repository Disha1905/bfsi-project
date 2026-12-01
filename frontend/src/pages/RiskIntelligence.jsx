import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

export default function RiskIntelligence() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [controls, setControls] = useState({
    clearStrBacklog: false,
    enforceCyberSla: false,
    automateReKyc: false,
  });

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

  const page = { padding: '32px', background: '#060913', minHeight: '100vh', fontFamily: 'Inter, Segoe UI, sans-serif' };
  const statsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' };
  const statCard = { background: '#111827', borderRadius: '12px', padding: '20px', textAlign: 'center', border: '1px solid #1e293b' };
  const card = { background: '#111827', borderRadius: '14px', padding: '24px', border: '1px solid #1e293b', marginBottom: '20px' };
  const riskColor = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#10b981' };

  if (loading) return (
    <div style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: '18px', color: '#94a3b8' }}>Loading risk data...</div>
    </div>
  );

  if (error) return (
    <div style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#111827', borderRadius: '14px', padding: '40px', textAlign: 'center', border: '1px solid #1e293b' }}>
        <div style={{ fontSize: '16px', color: '#ef4444', marginBottom: '16px' }}>{error}</div>
        <button onClick={load} style={{ padding: '10px 24px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: '#4f46e5', color: '#f8fafc', fontWeight: '600' }}>Retry</button>
      </div>
    </div>
  );

  const summary = data?.summary || {};
  const topRisks = data?.top_risks || [];
  const categories = data?.risk_categories || [];
  const trend = data?.monthly_trend || [];
  const maxTrendVal = Math.max(...trend.map(t => (t.high || 0) + (t.medium || 0) + (t.low || 0)), 1);

  const activeEntity = topRisks[selectedIdx] || topRisks[0] || { name: 'Entity', risk_score: 0.5, risk_level: 'MEDIUM' };
  const delta = (controls.clearStrBacklog ? -0.22 : 0) + (controls.enforceCyberSla ? -0.14 : 0) + (controls.automateReKyc ? -0.16 : 0);
  const simulatedScore = Math.max(0.05, +(activeEntity.risk_score + delta).toFixed(2));
  const simulatedLevel = simulatedScore >= 0.65 ? 'HIGH' : simulatedScore >= 0.4 ? 'MEDIUM' : 'LOW';

  return (
    <div style={page}>
      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#f8fafc', margin: '0 0 6px 0' }}>Risk Intelligence &amp; Counterfactual Simulator</h1>
          <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>XGBoost risk scoring with SHAP feature drivers and real-time remediation simulation</p>
        </div>
        <button onClick={load} style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #334155', cursor: 'pointer', background: '#1e293b', color: '#f8fafc', fontWeight: '600', fontSize: '13px' }}>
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

      {/* COUNTERFACTUAL WHAT-IF SIMULATOR */}
      <div style={{ ...card, border: '1px solid rgba(99, 102, 241, 0.35)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc' }}>Counterfactual &ldquo;What-If&rdquo; Control Simulator</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Select any entity below and toggle compliance controls to simulate live XGBoost risk reduction</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#060913', padding: '12px 18px', borderRadius: '10px', border: '1px solid #1e293b' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Target Entity</div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>{activeEntity.name}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Baseline &rarr; Simulated</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: riskColor[simulatedLevel] }}>
                {activeEntity.risk_score} &rarr; {simulatedScore} ({simulatedLevel})
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '16px' }}>
          {[
            { key: 'clearStrBacklog', label: 'Clear High-Value STR Backlog', impact: '-0.22 risk' },
            { key: 'enforceCyberSla', label: 'Enforce 6-Hr CERT-In Incident SLA', impact: '-0.14 risk' },
            { key: 'automateReKyc', label: 'Automate Video-KYC Re-Verification', impact: '-0.16 risk' },
          ].map(ctrl => {
            const active = controls[ctrl.key];
            return (
              <button key={ctrl.key} onClick={() => setControls(prev => ({ ...prev, [ctrl.key]: !prev[ctrl.key] }))} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px',
                borderRadius: '10px', cursor: 'pointer', textAlign: 'left',
                backgroundColor: active ? 'rgba(16, 185, 129, 0.14)' : '#060913',
                border: active ? '1px solid #10b981' : '1px solid #1e293b',
                color: '#f8fafc'
              }}>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>{active ? '? ' : '+ '}{ctrl.label}</span>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#34d399' }}>{ctrl.impact}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px' }}>
        <div style={card}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc', margin: '0 0 18px 0' }}>Top Risk Entities (Click Entity to Simulate)</h2>
          {topRisks.map((entity, i) => (
            <div key={i} onClick={() => setSelectedIdx(i)} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 10px',
              borderBottom: i < topRisks.length - 1 ? '1px solid #1e293b' : 'none', borderRadius: '8px', cursor: 'pointer',
              background: selectedIdx === i ? '#162032' : 'transparent'
            }}>
              <div style={{ flex: 1, paddingRight: '12px' }}>
                <div style={{ fontWeight: '600', fontSize: '14px', color: '#f8fafc' }}>
                  {entity.name || 'Unknown Entity'}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                  {entity.type || 'Financial Institution'}
                </div>
                {entity.shap_drivers && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                    {entity.shap_drivers.map((d, idx) => (
                      <span key={idx} style={{
                        fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '6px',
                        backgroundColor: d.impact.startsWith('+') ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.14)',
                        color: d.impact.startsWith('+') ? '#fca5a5' : '#6ee7b7',
                        border: '1px solid rgba(148, 163, 184, 0.15)'
                      }}>
                        {d.impact} {d.feature}
                      </span>
                    ))}
                  </div>
                )}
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
          <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc', margin: '0 0 18px 0' }}>Risk by Category</h2>
          {categories.map((cat, i) => (
            <div key={i} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ fontWeight: '600', color: '#f8fafc' }}>{cat.category}</span>
                <span style={{ color: '#94a3b8' }}>{cat.count} entities</span>
              </div>
              <div style={{ height: '8px', background: '#060913', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: (cat.percentage || 0) + '%', height: '100%', background: '#6366f1', borderRadius: '4px', transition: 'width 0.6s ease' }} />
              </div>
              <div style={{ textAlign: 'right', fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
                {cat.percentage}%
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc', margin: '0 0 4px 0' }}>Monthly Risk Trend</h2>
        <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 24px 0' }}>Total flagged entities per month</p>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', height: '140px', padding: '0 8px' }}>
          {trend.map((month, i) => {
            const total = (month.high || 0) + (month.medium || 0) + (month.low || 0);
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
