import { useState } from 'react';
import { api } from '../utils/api';

const presets = [
  { label: 'RBI KYC Circular', text: 'All banks must complete KYC renewal for high-risk customers within 30 days. Non-compliance will attract penalty up to Rs 10 lakh per instance under PMLA guidelines.' },
  { label: 'SEBI Insider Trading', text: 'Listed entities must establish a structured digital database for unpublished price sensitive information. Access must be logged and reported quarterly to SEBI.' },
  { label: 'Basel III Capital', text: 'Banks are required to maintain a minimum Common Equity Tier 1 capital ratio of 4.5% and a total capital ratio of 8% under revised Basel III norms effective from April 2024.' },
];

export default function ImpactAnalyzer() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('sentiment');

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const [sent, ner, cls] = await Promise.all([
        api.post('/api/v1/nlp/sentiment', { text }),
        api.post('/api/v1/nlp/ner', { text }),
        api.post('/api/v1/nlp/classify', { text }),
      ]);
      setResult({ sentiment: sent.data, ner: ner.data, classify: cls.data });
    } catch (e) {
      setError('Analysis failed. Make sure you are logged in and FastAPI is running.');
    }
    setLoading(false);
  };

  const page = { padding: '32px', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' };
  const card = { background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '20px' };
  const tabBtn = (active) => ({ padding: '10px 22px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px', background: active ? '#1e293b' : '#e2e8f0', color: active ? '#fff' : '#475569', transition: 'all 0.2s' });
  const scoreBar = (val, color) => (
    <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden', marginTop: '4px' }}>
      <div style={{ width: (val * 100) + '%', height: '100%', background: color, borderRadius: '4px', transition: 'width 0.5s' }} />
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
              <button key={i} onClick={() => setText(p.text)} style={{ padding: '6px 14px', borderRadius: '8px', border: '1.5px solid #e2e8f0', cursor: 'pointer', fontSize: '12px', fontWeight: '600', background: '#f8fafc', color: '#475569' }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste a regulatory circular, compliance clause, or policy text here..." style={{ width: '100%', minHeight: '140px', padding: '14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', resize: 'vertical', outline: 'none', boxSizing: 'border-box', color: '#1e293b' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>{text.length} characters</span>
          <button onClick={analyze} disabled={loading || !text.trim()} style={{ padding: '12px 32px', borderRadius: '10px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: loading ? '#94a3b8' : '#1e293b', color: '#fff', fontWeight: '700', fontSize: '14px' }}>
            {loading ? 'Analyzing...' : 'Analyze Impact'}
          </button>
        </div>
        {error && <div style={{ marginTop: '12px', padding: '12px', background: '#fee2e2', borderRadius: '8px', color: '#dc2626', fontSize: '13px' }}>{error}</div>}
      </div>

      {result && (
        <div style={card}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px' }}>
            {[['sentiment', 'Sentiment'], ['ner', 'Named Entities'], ['classify', 'Clause Type']].map(([key, label]) => (
              <button key={key} onClick={() => setActiveTab(key)} style={tabBtn(activeTab === key)}>{label}</button>
            ))}
          </div>

          {activeTab === 'sentiment' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                {[
                  { label: 'Label', value: result.sentiment.label, color: result.sentiment.label === 'POSITIVE' ? '#10b981' : result.sentiment.label === 'NEGATIVE' ? '#ef4444' : '#f59e0b' },
                  { label: 'Score', value: (result.sentiment.score * 100).toFixed(1) + '%', color: '#3b82f6' },
                  { label: 'Risk Tone', value: result.sentiment.risk_tone, color: '#8b5cf6' },
                ].map((item, i) => (
                  <div key={i} style={{ background: '#f8fafc', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                    <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>{item.label}</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: item.color }}>{item.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '10px' }}>Confidence Score</div>
                {scoreBar(result.sentiment.score, '#3b82f6')}
                <div style={{ textAlign: 'right', fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{(result.sentiment.score * 100).toFixed(1)}%</div>
              </div>
            </div>
          )}

          {activeTab === 'ner' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#3b82f6' }}>{result.ner.total_found}</div>
                  <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>Entities Found</div>
                </div>
                <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '18px' }}>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '10px' }}>Entity Summary</div>
                  {Object.entries(result.ner.summary || {}).map(([type, count]) => (
                    <div key={type} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '3px 0', color: '#475569' }}>
                      <span>{type}</span><strong>{count}</strong>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                {(result.ner.entities || []).map((ent, i) => (
                  <span key={i} style={{ display: 'inline-block', margin: '4px', padding: '5px 12px', borderRadius: '20px', background: '#3b82f620', color: '#3b82f6', fontSize: '12px', fontWeight: '600' }}>
                    {ent.text} <span style={{ color: '#94a3b8', fontWeight: '400' }}>({ent.label})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'classify' && (
            <div>
              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '20px', marginBottom: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>Clause Type Detected</div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#8b5cf6' }}>{result.classify.clause_type}</div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '6px' }}>Confidence: {(result.classify.confidence * 100).toFixed(1)}%</div>
              </div>
              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '12px' }}>All Scores</div>
                {Object.entries(result.classify.all_scores || {}).map(([label, score]) => (
                  <div key={label} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                      <span>{label}</span><span>{(score * 100).toFixed(1)}%</span>
                    </div>
                    {scoreBar(score, '#8b5cf6')}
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
