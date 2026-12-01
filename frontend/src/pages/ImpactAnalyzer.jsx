import { useState } from 'react';
import { api } from '../utils/api';

const presets = [
  { label: 'RBI KYC Circular', text: 'All banks must complete KYC renewal for high-risk customers within 30 days. Non-compliance will attract penalty up to Rs 10 lakh per instance under PMLA guidelines.' },
  { label: 'IRDAI Cyber SLA', text: 'Insurers must encrypt all policyholder PII and report any cyber incident to IRDAI within 6 hours of detection. Bi-annual VAPT audits are mandatory.' },
  { label: 'RBI Mule Account Rules', text: 'Banks and NBFCs must deploy real-time transaction monitoring for sub-Rs 50,000 UPI mule accounts and file STRs with FIU-IND within 7 working days.' },
];

const labelColor = {
  ORG: '#3b82f6', MONEY: '#10b981', DATE: '#f59e0b',
  GPE: '#8b5cf6', LAW: '#ef4444', PERSON: '#f97316', LOC: '#06b6d4',
};

const statusStyle = {
  'GAP DETECTED': { bg: '#162032', color: '#dc2626' },
  'PARTIALLY COVERED': { bg: '#162032', color: '#d97706' },
  'COVERED': { bg: '#162032', color: '#16a34a' },
};

function groupByLabel(entities) {
  const groups = {};
  (entities || []).forEach(ent => {
    const lbl = ent.label || ent.entity_group || 'OTHER';
    groups[lbl] = (groups[lbl] || 0) + 1;
  });
  return groups;
}

export default function ImpactAnalyzer() {
  const [text, setText] = useState('');
  const [autoTasks, setAutoTasks] = useState(true);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('gap');

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const [gap, sent, ner, cls] = await Promise.all([
        api.post('/api/v1/ai/gap-analysis', { circular_text: text, auto_create_tasks: autoTasks }),
        api.post('/api/v1/nlp/sentiment', { text }),
        api.post('/api/v1/nlp/ner', { text }),
        api.post('/api/v1/nlp/classify', { text }),
      ]);
      setResult({ gap: gap.data, sentiment: sent.data, ner: ner.data, classify: cls.data });
      setActiveTab('gap');
    } catch (e) {
      setError('Analysis failed. Make sure you are logged in and FastAPI is running.');
    }
    setLoading(false);
  };

  const page = { padding: '32px', background: '#060913', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const card = { background: '#111827', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '20px' };
  const tabBtn = (active) => ({
    padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
    fontWeight: '600', fontSize: '13px', background: active ? '#060913' : '#060913',
    color: active ? '#111827' : '#f8fafc', transition: 'all 0.2s'
  });

  return (
    <div style={page}>
      <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#060913', margin: '0 0 6px 0' }}>
        Regulatory Impact & SOP Gap-Mapping Agent
      </h1>
      <p style={{ fontSize: '14px', color: '#94a3b8', margin: '0 0 24px 0' }}>
        Diff new RBI/SEBI/IRDAI circulars against internal company SOPs, extract obligations, and auto-create remediation tasks
      </p>

      <div style={card}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#f8fafc', display: 'block', marginBottom: '8px' }}>
            Sample Regulatory Directives
          </label>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {presets.map((p, i) => (
              <button key={i} onClick={() => { setText(p.text); setResult(null); }}
                style={{ padding: '7px 16px', borderRadius: '8px', border: '1.5px solid #060913', cursor: 'pointer', fontSize: '12px', fontWeight: '600', background: '#060913', color: '#f8fafc' }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Paste a new RBI, SEBI, IRDAI, or PMLA circular here..."
          style={{ width: '100%', minHeight: '130px', padding: '14px', borderRadius: '10px', border: '1.5px solid #060913', fontSize: '14px', resize: 'vertical', outline: 'none', boxSizing: 'border-box', color: '#060913', lineHeight: '1.6' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', flexWrap: 'wrap', gap: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#f8fafc', fontWeight: '600', cursor: 'pointer' }}>
            <input type="checkbox" checked={autoTasks} onChange={e => setAutoTasks(e.target.checked)} />
            Auto-create PostgreSQL remediation tasks & trigger Redis alert on SOP gaps
          </label>
          <button onClick={analyze} disabled={loading || !text.trim()}
            style={{ padding: '12px 32px', borderRadius: '10px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: loading ? '#94a3b8' : '#060913', color: '#111827', fontWeight: '700', fontSize: '14px' }}>
            {loading ? 'Running Gap Agent...' : 'Run Gap & Impact Analysis'}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#111827', borderRadius: '8px', color: '#dc2626', fontSize: '13px' }}>
            {error}
          </div>
        )}
      </div>

      {result && (
        <div style={card}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', borderBottom: '1px solid #060913', paddingBottom: '14px', flexWrap: 'wrap' }}>
            {[
              ['gap', 'SOP Gap Analysis (Agent)'],
              ['sentiment', 'Sentiment'],
              ['ner', 'Named Entities'],
              ['classify', 'Clause Type']
            ].map(([key, label]) => (
              <button key={key} onClick={() => setActiveTab(key)} style={tabBtn(activeTab === key)}>{label}</button>
            ))}
          </div>

          {activeTab === 'gap' && result.gap && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '20px' }}>
                <div style={{ background: '#060913', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '26px', fontWeight: '700', color: '#060913' }}>{result.gap.summary.total_obligations}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Obligations Extracted</div>
                </div>
                <div style={{ background: '#111827', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '26px', fontWeight: '700', color: '#dc2626' }}>{result.gap.summary.gaps_detected}</div>
                  <div style={{ fontSize: '12px', color: '#991b1b' }}>SOP Gaps Detected</div>
                </div>
                <div style={{ background: '#111827', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '26px', fontWeight: '700', color: '#d97706' }}>{result.gap.summary.partially_covered}</div>
                  <div style={{ fontSize: '12px', color: '#92400e' }}>Partial Coverage</div>
                </div>
                <div style={{ background: '#111827', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '26px', fontWeight: '700', color: '#16a34a' }}>{result.gap.tasks_auto_created}</div>
                  <div style={{ fontSize: '12px', color: '#166534' }}>Tasks Auto-Created</div>
                </div>
              </div>

              {result.gap.analysis.map((item, idx) => {
                const badge = statusStyle[item.compliance_status] || statusStyle['PARTIALLY COVERED'];
                return (
                  <div key={idx} style={{ border: '1px solid #060913', borderRadius: '10px', padding: '16px', marginBottom: '12px', background: '#060913' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontWeight: '700', fontSize: '13px', color: '#060913' }}>
                        {item.clause_id} • Matched Policy: {item.matched_sop_id} ({item.department})
                      </span>
                      <span style={{ background: badge.bg, color: badge.color, padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700' }}>
                        {item.compliance_status} • SLA: {item.target_sla}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#060913', fontWeight: '500' }}>"{item.obligation_text}"</p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#f8fafc' }}>{item.gap_explanation}</p>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'sentiment' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div style={{ background: '#060913', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>Sentiment</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#060913', marginTop: '6px' }}>{result.sentiment.label}</div>
              </div>
              <div style={{ background: '#060913', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>Confidence</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#3b82f6', marginTop: '6px' }}>{(result.sentiment.score * 100).toFixed(1)}%</div>
              </div>
              <div style={{ background: '#060913', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>Risk Tone</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#8b5cf6', marginTop: '6px' }}>{result.sentiment.risk_tone || 'Regulatory Directive'}</div>
              </div>
            </div>
          )}

          {activeTab === 'ner' && (() => {
            const entities = result.ner.entities || [];
            const grouped = groupByLabel(entities);
            return (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {entities.map((ent, i) => {
                    const lbl = ent.label || ent.entity_group || 'OTHER';
                    const color = labelColor[lbl] || '#94a3b8';
                    return (
                      <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#111827', border: '1.5px solid ' + color + '40', borderRadius: '20px', padding: '5px 12px' }}>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#060913' }}>{ent.text}</span>
                        <span style={{ background: color + '20', color, fontSize: '10px', fontWeight: '700', padding: '1px 7px', borderRadius: '8px' }}>{lbl}</span>
                      </div>
                    );
                  })}
                  {Object.keys(grouped).length === 0 && <span style={{ color: '#94a3b8', fontSize: '13px' }}>No entities detected.</span>}
                </div>
              </div>
            );
          })()}

          {activeTab === 'classify' && (
            <div style={{ background: '#060913', borderRadius: '10px', padding: '24px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Clause Type Detected</div>
              <div style={{ fontSize: '26px', fontWeight: '700', color: '#8b5cf6' }}>{result.classify.clause_type}</div>
              <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '8px' }}>
                Confidence: <strong style={{ color: '#8b5cf6' }}>{(result.classify.confidence * 100).toFixed(1)}%</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
