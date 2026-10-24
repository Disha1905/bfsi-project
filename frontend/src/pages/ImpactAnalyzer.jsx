import React, { useState } from 'react';
import axios from 'axios';

const ImpactAnalyzer = () => {
  const [text, setText] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('sentiment');

  const analyze = async (type) => {
    if (!text.trim()) return;
    try {
      setLoading(true);
      setActiveTab(type);
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:8000/api/v1/nlp/' + type,
        { text },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      setResults({ type, data: res.data });
      setLoading(false);
    } catch (err) {
      console.error('NLP analysis failed', err);
      setResults({ type, data: { error: 'Analysis failed. Please try again.' } });
      setLoading(false);
    }
  };

  const sampleTexts = [
    'The Reserve Bank of India has mandated that all banks must complete KYC verification for existing customers by March 2025. Failure to comply will result in account freezing and penalty of Rs. 10,000 per account.',
    'SEBI circular dated 15th January 2024 requires all portfolio managers to submit quarterly reports. Non-compliance may lead to suspension of license.',
    'This agreement shall indemnify the party of the first part against all claims, damages, and losses arising from breach of regulatory obligations under PMLA 2002.',
  ];

  return (
    <div style={{ padding: '24px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '4px' }}>Regulatory Impact Analyzer</h1>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>AI-powered NLP: Sentiment Analysis, Named Entity Recognition, Clause Classification</p>

      {/* Text Input */}
      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
        <label style={{ fontSize: '14px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>
          Enter Regulatory Text or Contract Clause:
        </label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          rows={5}
          placeholder="Paste any regulatory circular, contract clause, or compliance document text here..."
          style={{ width: '100%', padding: '12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }}
        />

        {/* Sample Texts */}
        <div style={{ marginTop: '8px', marginBottom: '16px' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px' }}>Try a sample:</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {sampleTexts.map((s, i) => (
              <button key={i} onClick={() => setText(s)}
                style={{ fontSize: '12px', padding: '4px 10px', backgroundColor: '#e0e7ff', color: '#3730a3', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Sample {i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {[
            { type: 'sentiment', label: '?? Sentiment Analysis', color: '#2563eb' },
            { type: 'ner', label: '??? Named Entity Recognition', color: '#7c3aed' },
            { type: 'classify', label: '?? Clause Classification', color: '#059669' },
          ].map(btn => (
            <button key={btn.type} onClick={() => analyze(btn.type)} disabled={loading || !text.trim()}
              style={{ backgroundColor: btn.color, color: 'white', padding: '10px 20px', borderRadius: '6px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '14px', opacity: !text.trim() ? 0.6 : 1 }}>
              {loading && activeTab === btn.type ? 'Analyzing...' : btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {results && (
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' }}>
            {results.type === 'sentiment' && '?? Sentiment Analysis Results'}
            {results.type === 'ner' && '??? Named Entity Recognition Results'}
            {results.type === 'classify' && '?? Clause Classification Results'}
          </h2>

          {results.data.error ? (
            <p style={{ color: '#dc2626' }}>{results.data.error}</p>
          ) : results.type === 'sentiment' ? (
            <div>
              <div style={{ display: 'flex', gap: '24px', marginBottom: '16px' }}>
                <div style={{ textAlign: 'center', padding: '16px 32px', backgroundColor: '#f0fdf4', borderRadius: '8px' }}>
                  <p style={{ fontSize: '12px', color: '#6b7280' }}>Sentiment</p>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: results.data.label === 'POSITIVE' ? '#16a34a' : results.data.label === 'NEGATIVE' ? '#dc2626' : '#d97706', textTransform: 'uppercase' }}>
                    {results.data.label}
                  </p>
                </div>
                <div style={{ textAlign: 'center', padding: '16px 32px', backgroundColor: '#eff6ff', borderRadius: '8px' }}>
                  <p style={{ fontSize: '12px', color: '#6b7280' }}>Confidence</p>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563eb' }}>{(results.data.score * 100).toFixed(1)}%</p>
                </div>
                <div style={{ textAlign: 'center', padding: '16px 32px', backgroundColor: '#faf5ff', borderRadius: '8px' }}>
                  <p style={{ fontSize: '12px', color: '#6b7280' }}>Risk Tone</p>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c3aed' }}>{results.data.risk_tone || 'Neutral'}</p>
                </div>
              </div>
              <p style={{ color: '#374151', fontSize: '14px', backgroundColor: '#f9fafb', padding: '12px', borderRadius: '6px' }}>
                <strong>Interpretation:</strong> {results.data.interpretation || 'Analysis complete.'}
              </p>
            </div>
          ) : results.type === 'ner' ? (
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
                Found <strong>{results.data.entities?.length || 0}</strong> entities in the text:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {(results.data.entities || []).map((ent, i) => {
                  const colors = {
                    'ORG': { bg: '#dbeafe', text: '#1d4ed8' },
                    'DATE': { bg: '#dcfce7', text: '#166534' },
                    'MONEY': { bg: '#fef9c3', text: '#92400e' },
                    'LAW': { bg: '#f3e8ff', text: '#7e22ce' },
                    'PERSON': { bg: '#fce7f3', text: '#9d174d' },
                    'GPE': { bg: '#ffedd5', text: '#c2410c' },
                  };
                  const c = colors[ent.label] || { bg: '#f3f4f6', text: '#374151' };
                  return (
                    <div key={i} style={{ backgroundColor: c.bg, padding: '8px 14px', borderRadius: '8px' }}>
                      <span style={{ fontWeight: '700', color: c.text, fontSize: '14px' }}>{ent.text}</span>
                      <span style={{ fontSize: '11px', color: c.text, marginLeft: '6px', opacity: 0.8 }}>[{ent.label}]</span>
                    </div>
                  );
                })}
              </div>
              {results.data.summary && (
                <p style={{ marginTop: '16px', color: '#374151', fontSize: '14px', backgroundColor: '#f9fafb', padding: '12px', borderRadius: '6px' }}>
                  <strong>Summary:</strong> {results.data.summary}
                </p>
              )}
            </div>
          ) : (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                <div style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #22c55e' }}>
                  <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Primary Clause Type</p>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#166534' }}>{results.data.clause_type || 'General'}</p>
                </div>
                <div style={{ backgroundColor: '#eff6ff', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
                  <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Confidence</p>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1d4ed8' }}>{(results.data.confidence * 100).toFixed(1)}%</p>
                </div>
              </div>
              {results.data.all_scores && (
                <div style={{ marginTop: '16px' }}>
                  <p style={{ fontWeight: '600', color: '#374151', marginBottom: '10px', fontSize: '14px' }}>All Category Scores:</p>
                  {Object.entries(results.data.all_scores).map(([label, score], i) => (
                    <div key={i} style={{ marginBottom: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '3px' }}>
                        <span style={{ color: '#374151' }}>{label}</span>
                        <span style={{ fontWeight: '600', color: '#1f2937' }}>{(score * 100).toFixed(1)}%</span>
                      </div>
                      <div style={{ backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '6px' }}>
                        <div style={{ backgroundColor: '#2563eb', borderRadius: '9999px', height: '6px', width: (score * 100) + '%' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p style={{ marginTop: '16px', color: '#374151', fontSize: '14px', backgroundColor: '#f9fafb', padding: '12px', borderRadius: '6px' }}>
                <strong>Compliance Note:</strong> {results.data.compliance_note || 'Review this clause carefully for regulatory implications.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImpactAnalyzer;
