import { useState, useRef, useEffect } from 'react';

const SUGGESTED = [
  'What is the penalty for KYC non-compliance?',
  'What is the minimum net worth for portfolio managers?',
  'How many days to file STR under PMLA?',
  'What is the claim settlement ratio requirement for insurers?',
  'When must policy documents be issued after premium receipt?',
];

export default function ChatQA() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your BFSI Compliance AI Assistant powered by Llama3. Ask me anything about RBI, SEBI, IRDAI, or PMLA regulations!' }
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);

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
        body: JSON.stringify({ question: q })
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.answer || data.detail || 'No response received.'
      }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Error connecting to AI backend. Please ensure Ollama is running.'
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

      {/* Header */}
      <div style={{ padding: '20px 24px', backgroundColor: 'white', borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>AI Compliance Assistant</h1>
        <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0' }}>Powered by Llama3 and RAG on RBI, SEBI, IRDAI, PMLA documents</p>
      </div>

      {/* Suggested questions */}
      <div style={{ padding: '12px 24px', backgroundColor: '#eff6ff', borderBottom: '1px solid #dbeafe' }}>
        <p style={{ fontSize: '12px', color: '#3b82f6', fontWeight: 600, margin: '0 0 8px', textTransform: 'uppercase' }}>Try asking:</p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {SUGGESTED.map((q, i) => (
            <button key={i} onClick={() => send(q)} style={{
              padding: '6px 12px', backgroundColor: 'white', border: '1px solid #bfdbfe',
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
              maxWidth: '75%', padding: '14px 18px', borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              backgroundColor: m.role === 'user' ? '#1d4ed8' : 'white',
              color: m.role === 'user' ? 'white' : '#1e293b',
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
              fontSize: '14px', lineHeight: '1.6'
            }}>
              {m.role === 'assistant' && (
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#3b82f6', marginBottom: '6px', textTransform: 'uppercase' }}>
                  AI Assistant
                </div>
              )}
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '14px 18px', backgroundColor: 'white', borderRadius: '18px 18px 18px 4px', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width: '8px', height: '8px', backgroundColor: '#3b82f6', borderRadius: '50%', animation: 'pulse 1s infinite', animationDelay: i * 0.2 + 's' }} />
                ))}
                <span style={{ fontSize: '13px', color: '#64748b', marginLeft: '8px' }}>Llama3 is thinking...</span>
              </div>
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
            style={{
              flex: 1, padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '10px',
              fontSize: '14px', resize: 'none', outline: 'none', fontFamily: 'Segoe UI, sans-serif',
              color: '#1e293b'
            }}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{
            padding: '12px 24px', backgroundColor: loading || !input.trim() ? '#93c5fd' : '#1d4ed8',
            color: 'white', border: 'none', borderRadius: '10px', cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap'
          }}>
            Send
          </button>
        </div>
        <p style={{ fontSize: '11px', color: '#94a3b8', margin: '8px 0 0' }}>Press Enter to send, Shift+Enter for new line</p>
      </div>
    </div>
  );
}
