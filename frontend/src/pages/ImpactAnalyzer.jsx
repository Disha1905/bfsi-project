import { useState } from 'react';
import { api } from '../utils/api';

const presets = [
  { label: 'RBI KYC Circular', text: 'All banks must complete KYC renewal for high-risk customers within 30 days. Non-compliance will attract penalty up to Rs 10 lakh per instance under PMLA guidelines.' },
  { label: 'SEBI Insider Trading', text: 'Listed entities must establish a structured digital database for unpublished price sensitive information. Access must be logged and reported quarterly to SEBI.' },
  { label: 'Basel III Capital', text: 'Banks are required to maintain a minimum Common Equity Tier 1 capital ratio of 4.5% and a total capital ratio of 8% under revised Basel III norms effective from April 2024.' },
];

const labelColor = {
  ORG:   '#3b82f6',
  MONEY: '#10b981',
  DATE:  '#f59e0b',
  GPE:   '#8b5cf6',
  LAW:   '#ef4444',
  PERSON:'#f97316',
  LOC:   '#06b6d4',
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
  const [text, setText]       = useState('');
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [activeTab, setActiveTab] = useState('sentiment');

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const [sent, ner, cls] = await Promise.all([
        api.post('/api/v1/nlp/sentiment', { text }),
        api.post('/api/v1/nlp/ner',       { text }),
        api.post('/api/v1/nlp/classify',  { text }),
      ]);
      setResult({ sentiment: sent.data, ner: ner.data, classify: cls.data });
      setActiveTab('sentiment');
    } catch (e) {
      setError('Analysis failed. Make sure you are logged in and FastAPI is running.');
    }
    setLoading(false);
  };

  const page    = { padding: '32px', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const card    = { background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '20px' };
  const tabBtn  = (active) => ({ padding: '10px 22px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px', background: active ? '#1e293b' : '#e2e8f0', color: active ? '#fff' : '#475569', transition: 'all 0.2s' });
  const infoBox = (value, label, color) => (
    <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
      <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>{label}</div>
      <div style={{ fontSize: '20px', fontWeight: '700', color }}>{value}</div>
    </div>
  );
  const scoreBar = (val, color) => (
    <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden', marginTop: '4px' }}>
      <div style={{ width: (val * 100) + '%', height: '100%', background: color, borderRadius: '4px', transition: 'width 0.6s ease' }} />
    </div>
  );

  return (
    <div style={page}>
      <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', margin: '0 0 6px 0' }}>Impact Analyzer</h1>
      <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 24px 0' }}>Analyze regulatory text for sentiment, named entities, and clause classification</p>

      <div style={card}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>Quick Presets</label>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {presets.map((p, i) => (
              <button key={i} onClick={() => { setText(p.text); setResult(null); }}
                style={{ padding: '7px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', cursor: 'pointer', fontSize: '12px', fontWeight: '600', background: '#f8fafc', color: '#475569' }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Paste a regulatory circular, compliance clause, or policy text here..."
          style={{ width: '100%', minHeight: '130px', padding: '14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', resize: 'vertical', outline: 'none', boxSizing: 'border-box', color: '#1e293b', lineHeight: '1.6' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>{text.length} characters</span>
          <button onClick={analyze} disabled={loading || !text.trim()}
            style={{ padding: '12px 32px', borderRadius: '10px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: loading ? '#94a3b8' : '#1e293b', color: '#fff', fontWeight: '700', fontSize: '14px' }}>
            {loading ? 'Analyzing...' : 'Analyze Impact'}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#fee2e2', borderRadius: '8px', color: '#dc2626', fontSize: '13px' }}>
            {error}
          </div>
        )}
      </div>

      {result && (
        <div style={card}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px', flexWrap: 'wrap' }}>
            {[['sentiment', 'Sentiment'], ['ner', 'Named Entities'], ['classify', 'Clause Type']].map(([key, label]) => (
              <button key={key} onClick={() => setActiveTab(key)} style={tabBtn(activeTab === key)}>{label}</button>
            ))}
          </div>

          {activeTab === 'sentiment' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                {infoBox(
                  result.sentiment.label,
                  'Sentiment',
                  result.sentiment.label === 'POSITIVE' ? '#10b981' : result.sentiment.label === 'NEGATIVE' ? '#ef4444' : '#f59e0b'
                )}
                {infoBox((result.sentiment.score * 100).toFixed(1) + '%', 'Confidence', '#3b82f6')}
                {infoBox(result.sentiment.risk_tone || 'Neutral', 'Risk Tone', '#8b5cf6')}
              </div>
              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Confidence Score</div>
                {scoreBar(result.sentiment.score, '#3b82f6')}
                <div style={{ textAlign: 'right', fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                  {(result.sentiment.score * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ner' && (() => {
            const entities = result.ner.entities || [];
            const grouped  = groupByLabel(entities);
            const total    = result.ner.total_found || entities.length;
            return (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '20px', textAlign: 'center' }}>
                    <div style={{ fontSize: '40px', fontWeight: '700', color: '#3b82f6' }}>{total}</div>
                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '6px' }}>Entities Found</div>
                  </div>
                  <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '20px' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#374151', marginBottom: '12px' }}>Entity Summary</div>
                    {Object.keys(grouped).length === 0 && (
                      <div style={{ fontSize: '13px', color: '#94a3b8' }}>No entities detected</div>
                    )}
                    {Object.entries(grouped).map(([type, count]) => (
                      <div key={type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid #e2e8f0' }}>
                        <span style={{ background: (labelColor[type] || '#64748b') + '20', color: labelColor[type] || '#64748b', padding: '2px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>{type}</span>
                        <span style={{ fontWeight: '700', color: '#1e293b', fontSize: '14px' }}>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#374151', marginBottom: '12px' }}>Detected Entities</div>
                  {entities.length === 0 && (
                    <div style={{ fontSize: '13px', color: '#94a3b8' }}>No entities found in the text.</div>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {entities.map((ent, i) => {
                      const lbl   = ent.label || ent.entity_group || 'OTHER';
                      const color = labelColor[lbl] || '#64748b';
                      return (
                        <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fff', border: '1.5px solid ' + color + '40', borderRadius: '20px', padding: '5px 12px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                          <span style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{ent.text}</span>
                          <span style={{ background: color + '20', color: color, fontSize: '10px', fontWeight: '700', padding: '1px 7px', borderRadius: '8px' }}>{lbl}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'classify' && (
            <div>
              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '24px', marginBottom: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>Clause Type Detected</div>
                <div style={{ fontSize: '26px', fontWeight: '700', color: '#8b5cf6' }}>{result.classify.clause_type}</div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '8px' }}>
                  Confidence: <strong style={{ color: '#8b5cf6' }}>{(result.classify.confidence * 100).toFixed(1)}%</strong>
                </div>
              </div>

              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#374151', marginBottom: '14px' }}>All Category Scores</div>
                {Object.entries(result.classify.all_scores || {}).map(([label, score]) => (
                  <div key={label} style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#475569', marginBottom: '5px' }}>
                      <span style={{ fontWeight: label === result.classify.clause_type ? '700' : '400', color: label === result.classify.clause_type ? '#8b5cf6' : '#475569' }}>{label}</span>
                      <span style={{ fontWeight: '600' }}>{(score * 100).toFixed(1)}%</span>
                    </div>
                    {scoreBar(score, label === result.classify.clause_type ? '#8b5cf6' : '#cbd5e1')}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
