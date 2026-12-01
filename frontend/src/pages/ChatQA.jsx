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
      content: 'Hello! I am your Grounded BFSI Compliance AI Assistant (Hybrid FAISS + Llama3). Ask any question on RBI, SEBI, IRDAI, or PMLA circulars—every response includes verified circular citations.',
      citations: [],
      grounded: true
    }
  ]);
  const [regulator, setRegulator] = useState('ALL');
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);
  const bottomRef                 = useRef(null);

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
        content: 'Error connecting to AI backend. Ensure FastAPI is running on port 8000.',
        citations: [],
        grounded: false
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Segoe UI, sans-serif' }}>

      {/* Header + Regulator Filter */}
      <div style={{ padding: '18px 24px', backgroundColor: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>Grounded Regulatory RAG Assistant</h1>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0' }}>Hybrid FAISS Vector + Circular-ID Retrieval with Hallucination Guardrails</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', marginRight: '4px' }}>Regulator:</span>
          {REGULATORS.map(reg => (
            <button key={reg} onClick={() => setRegulator(reg)} style={{
              padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontSize: '12px', fontWeight: 700,
              backgroundColor: regulator === reg ? '#1e293b' : '#f1f5f9',
              color: regulator === reg ? 'white' : '#475569'
            }}>{reg}</button>
          ))}
        </div>
      </div>

      {/* Suggested questions */}
      <div style={{ padding: '12px 24px', backgroundColor: '#eff6ff', borderBottom: '1px solid #dbeafe' }}>
        <p style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 700, margin: '0 0 8px', textTransform: 'uppercase' }}>Verified Regulatory Queries:</p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {SUGGESTED.map((q, i) => (
            <button key={i} onClick={() => send(q)} style={{
              padding: '5px 12px', backgroundColor: 'white', border: '1px solid #bfdbfe',
              borderRadius: '16px', fontSize: '12px', color: '#1d4ed8', cursor: 'pointer'
            }}>{q}</button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '78%', padding: '16px 20px',
              borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              backgroundColor: m.role === 'user' ? '#1d4ed8' : 'white',
              color: m.role === 'user' ? 'white' : '#1e293b',
              boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
              fontSize: '14px', lineHeight: '1.6'
            }}>
              {m.role === 'assistant' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase' }}>
                    BFSI Compliance AI
                  </span>
                  <span style={{
                    fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px',
                    backgroundColor: m.grounded ? '#dcfce7' : '#fee2e2',
                    color: m.grounded ? '#166534' : '#991b1b'
                  }}>
                    {m.grounded ? 'VERIFIED GROUNDING' : 'UNVERIFIED / LOW CONFIDENCE'}
                  </span>
                </div>
              )}

              <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>

              {/* Citation Cards */}
              {m.citations && m.citations.length > 0 && (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>
                    Retrieved Regulatory Sources ({m.citations.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {m.citations.map((c, idx) => (
                      <div key={idx} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>
                            [{c.regulator}] {c.circular_id}
                          </span>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb' }}>
                            Match: {(c.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '3px' }}>{c.title}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{c.snippet}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '14px 18px', backgroundColor: 'white', borderRadius: '18px 18px 18px 4px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', fontSize: '13px', color: '#64748b' }}>
              Retrieving regulatory circulars & generating grounded answer...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '16px 24px', backgroundColor: 'white', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about RBI, SEBI, IRDAI, PMLA regulations... (Enter to send)"
            rows={2}
            style={{ flex: 1, padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '10px', fontSize: '14px', resize: 'none', outline: 'none', color: '#1e293b' }}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{
            padding: '12px 24px', backgroundColor: loading || !input.trim() ? '#93c5fd' : '#1d4ed8',
            color: 'white', border: 'none', borderRadius: '10px', cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 600, fontSize: '14px'
          }}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
