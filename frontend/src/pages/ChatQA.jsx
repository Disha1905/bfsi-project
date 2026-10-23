import { useState } from 'react'

const REGULATORS = ['All', 'RBI', 'SEBI', 'IRDAI', 'PMLA', 'NABARD']

const SUGGESTED_QUESTIONS = [
  "What is the penalty for KYC non-compliance?",
  "What is the minimum net worth for portfolio managers?",
  "How many days to file STR under PMLA?",
  "What is the claim settlement ratio requirement for insurers?",
  "When must policy documents be issued after premium receipt?"
]

export default function ChatQA() {
  const [messages, setMessages]               = useState([
    {
      role: 'assistant',
      content: '👋 Hello! I am your BFSI Compliance AI Assistant powered by Llama3. Ask me anything about RBI, SEBI, IRDAI, or PMLA regulations!',
      sources: []
    }
  ])
  const [inputMessage, setInputMessage]       = useState('')
  const [isLoading, setIsLoading]             = useState(false)
  const [selectedRegulator, setSelectedRegulator] = useState('All')

  // ── Send message to real Llama3 RAG backend ──────────────────
  const handleSend = async () => {
    if (!inputMessage.trim()) return

    const userMsg = { role: 'user', content: inputMessage }
    setMessages(prev => [...prev, userMsg])
    const questionAsked = inputMessage
    setInputMessage('')
    setIsLoading(true)

    try {
      const token = localStorage.getItem('token')

      const response = await fetch('http://localhost:8000/api/v1/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: questionAsked,
          regulator: selectedRegulator
        })
      })

      if (!response.ok) throw new Error(`Server error: ${response.status}`)

      const data = await response.json()

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.answer || 'Sorry, I could not get a response.',
        sources: data.sources || []
      }])

    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Error: ${error.message}. Make sure backend is running at port 8000.`,
        sources: []
      }])
    } finally {
      setIsLoading(false)
    }
  }

  // ── Enter key to send ─────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // ── Click a suggested question ────────────────────────────────
  const handleSuggestion = (q) => {
    setInputMessage(q)
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: 'Inter, sans-serif'
    }}>

      {/* ── Header ── */}
      <div style={{
        backgroundColor: '#1e40af',
        color: 'white',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
            🤖 AI Compliance Assistant
          </h1>
          <p style={{ margin: 0, fontSize: '13px', opacity: 0.8 }}>
            Powered by Llama3 · RAG on RBI, SEBI, IRDAI, PMLA documents
          </p>
        </div>

        {/* Regulator filter */}
        <select
          value={selectedRegulator}
          onChange={e => setSelectedRegulator(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '14px',
            backgroundColor: 'rgba(255,255,255,0.15)',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          {REGULATORS.map(r => (
            <option key={r} value={r} style={{ color: '#1e40af' }}>{r}</option>
          ))}
        </select>
      </div>

      {/* ── Suggested Questions ── */}
      <div style={{
        padding: '12px 24px',
        backgroundColor: '#eff6ff',
        borderBottom: '1px solid #dbeafe',
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap'
      }}>
        <span style={{ fontSize: '12px', color: '#3b82f6', fontWeight: 600, alignSelf: 'center' }}>
          💡 Try:
        </span>
        {SUGGESTED_QUESTIONS.map((q, i) => (
          <button
            key={i}
            onClick={() => handleSuggestion(q)}
            style={{
              padding: '4px 10px',
              backgroundColor: 'white',
              border: '1px solid #bfdbfe',
              borderRadius: '20px',
              fontSize: '12px',
              color: '#1e40af',
              cursor: 'pointer'
            }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* ── Messages ── */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            <div style={{
              maxWidth: '70%',
              padding: '12px 16px',
              borderRadius: msg.role === 'user'
                ? '18px 18px 4px 18px'
                : '18px 18px 18px 4px',
              backgroundColor: msg.role === 'user'
                ? '#1e40af'
                : 'white',
              color: msg.role === 'user' ? 'white' : '#1f2937',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              {/* Role label */}
              <div style={{
                fontSize: '11px',
                fontWeight: 600,
                marginBottom: '6px',
                opacity: 0.7
              }}>
                {msg.role === 'user' ? '👤 You' : '🤖 AI Assistant'}
              </div>

              {/* Message content */}
              <div style={{ whiteSpace: 'pre-wrap' }}>
                {msg.content}
              </div>

              {/* Sources */}
              {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                <div style={{
                  marginTop: '10px',
                  padding: '6px 10px',
                  backgroundColor: 'rgba(99,102,241,0.1)',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#6366f1'
                }}>
                  📚 Sources: {msg.sources.join(' · ')}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{
              padding: '12px 20px',
              backgroundColor: 'white',
              borderRadius: '18px 18px 18px 4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              color: '#6b7280',
              fontSize: '14px'
            }}>
              🤔 Llama3 is thinking...
            </div>
          </div>
        )}
      </div>

      {/* ── Input Bar ── */}
      <div style={{
        padding: '16px 24px',
        backgroundColor: 'white',
        borderTop: '1px solid #e5e7eb',
        display: 'flex',
        gap: '12px',
        alignItems: 'flex-end'
      }}>
        <textarea
          value={inputMessage}
          onChange={e => setInputMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about RBI, SEBI, IRDAI, PMLA regulations... (Enter to send)"
          rows={2}
          style={{
            flex: 1,
            padding: '12px',
            border: '1px solid #d1d5db',
            borderRadius: '10px',
            fontSize: '14px',
            outline: 'none',
            resize: 'none',
            fontFamily: 'inherit',
            lineHeight: '1.5'
          }}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !inputMessage.trim()}
          style={{
            padding: '12px 24px',
            backgroundColor: isLoading || !inputMessage.trim()
              ? '#93c5fd'
              : '#1e40af',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: isLoading || !inputMessage.trim()
              ? 'not-allowed'
              : 'pointer',
            whiteSpace: 'nowrap'
          }}
        >
          {isLoading ? '⏳ Thinking...' : '📤 Send'}
        </button>
      </div>

    </div>
  )
}