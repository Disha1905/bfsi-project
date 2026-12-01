import { useState, useRef, useEffect } from 'react';

const SUGGESTED = [
  'What is the periodic KYC updation timeline for high-risk customers under RBI?',
  'How many days to file Suspicious Transaction Reports (STR) with FIU-IND?',
  'What are SEBI Structured Digital Database (SDD) rules for UPSI?',
  'What is the Cash Transaction Report (CTR) threshold under PMLA?',
  'Within how many hours must cyber incidents be reported to IRDAI?',
];

const REGULATORS = ['ALL', 'RBI', 'SEBI', 'IRDAI', 'PMLA'];

export default function ChatQA() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Grounded BFSI Compliance Assistant ready. Query RBI, SEBI, IRDAI, or PMLA circulars—every answer is backed by hybrid FAISS retrieval and verifiable circular citations.',
      citations: [],
      grounded: true
    }
  ]);
  const [regulator, setRegulator] = useState('ALL');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (question) => {
    const q = question || input.trim();
    if (!q) return;
    setMessages(prev => [...prev, { role: 'user', content: q }]);
    setInput('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8000/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ question: q, regulator })
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.answer || data.detail || 'No response received.',
        citations: data.citations || [],
        grounded: data.grounded !== false
      }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Error connecting to FastAPI AI backend on port 8000.',
        citations: [],
        grounded: false
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg-canvas)' }}>
      {/* Header */}
      <div style={{ padding: '18px 28px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '19px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Grounded Regulatory RAG</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: '3px 0 0' }}>Hybrid FAISS Vector + Circular-ID Retrieval with Hallucination Guardrails</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          {REGULATORS.map(reg => (
            <button key={reg} onClick={() => setRegulator(reg)} style={{
              padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', cursor: 'pointer',
              fontSize: '12px', fontWeight: 700,
              background: regulator === reg ? 'var(--accent-primary)' : 'var(--bg-subtle)',
              color: regulator === reg ? '#111827' : 'var(--text-secondary)'
            }}>{reg}</button>
          ))}
        </div>
      </div>

      {/* Prompts Bar */}
      <div style={{ padding: '10px 28px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>SAMPLE QUERIES:</span>
        {SUGGESTED.map((q, i) => (
          <button key={i} onClick={() => send(q)} style={{
            padding: '5px 11px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
            borderRadius: '16px', fontSize: '11px', color: 'var(--text-secondary)', cursor: 'pointer'
          }}>{q}</button>
        ))}
      </div>

      {/* Chat Stream */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '78%', padding: '16px 20px', borderRadius: '14px',
              background: m.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: m.role === 'user' ? '#111827' : 'var(--text-primary)',
              border: m.role === 'user' ? 'none' : '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-sm)', fontSize: '14px', lineHeight: 1.6
            }}>
              {m.role === 'assistant' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-primary)' }}>REGSENSE AI</span>
                  <span style={{
                    fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px',
                    background: m.grounded ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                    color: m.grounded ? '#10b981' : '#ef4444'
                  }}>
                    {m.grounded ? 'VERIFIED CITATIONS' : 'LOW CONFIDENCE'}
                  </span>
                </div>
              )}
              <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>

              {m.citations && m.citations.length > 0 && (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '0.05em' }}>
                    RETRIEVED REGULATORY SOURCES ({m.citations.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {m.citations.map((c, idx) => (
                      <div key={idx} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>
                            [{c.regulator}] {c.circular_id}
                          </span>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#10b981' }}>
                            {(c.confidence * 100).toFixed(0)}% Match
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '2px' }}>{c.title}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.snippet}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Retrieving circular vectors & synthesizing answer...</div>}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '14px 28px', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about RBI KYC timelines, SEBI SDD, PMLA CTR thresholds, IRDAI cyber SLAs..."
          style={{ flex: 1, padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
        />
        <button onClick={() => send()} disabled={loading || !input.trim()} style={{
          padding: '12px 24px', borderRadius: '10px', border: 'none', background: 'var(--accent-primary)', color: '#111827', fontWeight: 600, cursor: 'pointer'
        }}>
          Ask AI
        </button>
      </div>
    </div>
  );
}
