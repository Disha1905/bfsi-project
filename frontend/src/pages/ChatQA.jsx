import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'
import axios from 'axios'

const REGULATORS = ['All', 'RBI', 'SEBI', 'IRDAI', 'AMFI']

const SUGGESTED = [
  'What are RBI KYC requirements?',
  'SEBI insider trading disclosure rules?',
  'IRDAI policyholder grievance guidelines?',
  'AML compliance requirements for banks?',
  'Latest AMFI mutual fund regulations?',
]

export default function ChatQA() {
  const { token } = useAuth()
  const [messages,  setMessages]  = useState([])
  const [input,     setInput]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [regulator, setRegulator] = useState('All')
  const [source,    setSource]    = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (question = input) => {
    if (!question.trim()) return
    setInput('')
    setLoading(true)

    // Add user message
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      text: question
    }])

    try {
      const res = await axios.post(
        'http://localhost:8000/api/v1/qa/query',
        {
          question,
          regulator: regulator === 'All' ? null : regulator
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        text: res.data.answer,
        sources: res.data.sources,
        confidence: res.data.confidence,
        query_id: res.data.query_id
      }])

    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'error',
        text: 'Failed to get response. Please try again!'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />

      <div style={{
        marginLeft: '240px',
        flex: 1,
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <Navbar title="AI Compliance Q&A" />

        <div style={{
          display: 'flex',
          flex: 1,
          height: 'calc(100vh - 60px)'
        }}>

          {/* Suggested Questions Sidebar */}
          <div style={{
            width: '240px',
            backgroundColor: 'white',
            borderRight: '1px solid #e5e7eb',
            padding: '16px',
            overflowY: 'auto'
          }}>
            <p style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#6b7280',
              textTransform: 'uppercase',
              margin: '0 0 12px 0'
            }}>
              Suggested Questions
            </p>
            {SUGGESTED.map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 12px',
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#374151',
                  cursor: 'pointer',
                  marginBottom: '8px',
                  lineHeight: '1.4'
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Main Chat Area */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column'
          }}>

            {/* Regulator Filter */}
            <div style={{
              padding: '12px 16px',
              backgroundColor: 'white',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              gap: '8px',
              alignItems: 'center'
            }}>
              <span style={{
                fontSize: '13px',
                color: '#6b7280',
                marginRight: '4px'
              }}>
                Filter:
              </span>
              {REGULATORS.map(r => (
                <button
                  key={r}
                  onClick={() => setRegulator(r)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '20px',
                    border: 'none',
                    backgroundColor: regulator === r
                      ? '#1e40af'
                      : '#f3f4f6',
                    color: regulator === r
                      ? 'white'
                      : '#374151',
                    fontSize: '13px',
                    fontWeight: regulator === r
                      ? '600'
                      : '400',
                    cursor: 'pointer'
                  }}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Messages Area */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>

              {/* Empty State */}
              {messages.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '60px 20px'
                }}>
                  <div style={{
                    fontSize: '60px',
                    marginBottom: '16px'
                  }}>
                    🤖
                  </div>
                  <h2 style={{
                    fontSize: '20px',
                    fontWeight: '600',
                    color: '#1f2937',
                    margin: '0 0 8px 0'
                  }}>
                    BFSI Compliance Expert
                  </h2>
                  <p style={{
                    color: '#6b7280',
                    fontSize: '14px',
                    margin: 0
                  }}>
                    Ask me anything about RBI, SEBI,
                    IRDAI or AMFI regulations!
                  </p>
                </div>
              )}

              {/* Message Bubbles */}
              {messages.map(msg => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user'
                      ? 'flex-end'
                      : 'flex-start'
                  }}
                >
                  {/* User Message */}
                  {msg.role === 'user' && (
                    <div style={{
                      backgroundColor: '#1e40af',
                      color: 'white',
                      padding: '12px 16px',
                      borderRadius: '18px 18px 4px 18px',
                      maxWidth: '70%',
                      fontSize: '14px',
                      lineHeight: '1.5'
                    }}>
                      {msg.text}
                    </div>
                  )}

                  {/* AI Message */}
                  {msg.role === 'assistant' && (
                    <div style={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      padding: '16px',
                      borderRadius: '4px 18px 18px 18px',
                      maxWidth: '75%',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                    }}>
                      {/* Answer */}
                      <p style={{
                        fontSize: '14px',
                        color: '#1f2937',
                        lineHeight: '1.6',
                        margin: '0 0 12px 0',
                        whiteSpace: 'pre-wrap'
                      }}>
                        {msg.text}
                      </p>

                      {/* Confidence */}
                      {msg.confidence !== undefined && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '12px'
                        }}>
                          <div style={{
                            flex: 1,
                            height: '4px',
                            backgroundColor: '#f3f4f6',
                            borderRadius: '2px',
                            overflow: 'hidden'
                          }}>
                            <div style={{
                              height: '100%',
                              width: `${msg.confidence * 100}%`,
                              backgroundColor: '#16a34a',
                              borderRadius: '2px'
                            }} />
                          </div>
                          <span style={{
                            fontSize: '11px',
                            color: '#6b7280'
                          }}>
                            {Math.round(msg.confidence * 100)}% confidence
                          </span>
                        </div>
                      )}

                      {/* Sources */}
                      {msg.sources?.length > 0 && (
                        <div style={{
                          borderTop: '1px solid #f3f4f6',
                          paddingTop: '10px'
                        }}>
                          <p style={{
                            fontSize: '11px',
                            fontWeight: '600',
                            color: '#6b7280',
                            margin: '0 0 8px 0'
                          }}>
                            📚 Sources:
                          </p>
                          <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '6px'
                          }}>
                            {msg.sources.map((src, i) => (
                              <button
                                key={i}
                                onClick={() => setSource(src)}
                                style={{
                                  backgroundColor: '#eff6ff',
                                  color: '#1e40af',
                                  border: '1px solid #bfdbfe',
                                  borderRadius: '20px',
                                  padding: '3px 10px',
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                  fontWeight: '500'
                                }}
                              >
                                [{i+1}] {src.regulator}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Feedback */}
                      <div style={{
                        borderTop: '1px solid #f3f4f6',
                        paddingTop: '10px',
                        marginTop: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}>
                        <span style={{
                          fontSize: '11px',
                          color: '#9ca3af'
                        }}>
                          Was this helpful?
                        </span>
                        <button style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '16px'
                        }}>
                          👍
                        </button>
                        <button style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '16px'
                        }}>
                          👎
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Error Message */}
                  {msg.role === 'error' && (
                    <div style={{
                      backgroundColor: '#fee2e2',
                      color: '#dc2626',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      maxWidth: '70%'
                    }}>
                      ❌ {msg.text}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <div style={{ display: 'flex' }}>
                  <div style={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    padding: '16px',
                    borderRadius: '4px 18px 18px 18px',
                    display: 'flex',
                    gap: '6px',
                    alignItems: 'center'
                  }}>
                    {[0,1,2].map(i => (
                      <div
                        key={i}
                        style={{
                          width: '8px',
                          height: '8px',
                          backgroundColor: '#1e40af',
                          borderRadius: '50%',
                          animation: 'bounce 1s infinite',
                          animationDelay: `${i * 0.2}s`
                        }}
                      />
                    ))}
                    <span style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      marginLeft: '8px'
                    }}>
                      AI is thinking...
                    </span>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <div style={{
              padding: '16px',
              backgroundColor: 'white',
              borderTop: '1px solid #e5e7eb'
            }}>
              <div style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-end'
              }}>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      sendMessage()
                    }
                  }}
                  placeholder="Ask about RBI, SEBI, IRDAI regulations... (Press Enter to send)"
                  rows={2}
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '12px',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'none',
                    fontFamily: 'inherit',
                    lineHeight: '1.5'
                  }}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: loading || !input.trim()
                      ? '#93c5fd'
                      : '#1e40af',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: loading || !input.trim()
                      ? 'not-allowed'
                      : 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {loading ? '⏳' : '🚀 Send'}
                </button>
              </div>
              <p style={{
                fontSize: '11px',
                color: '#9ca3af',
                margin: '8px 0 0 0',
                textAlign: 'center'
              }}>
                Press Enter to send • Shift+Enter for new line
              </p>
            </div>
          </div>

          {/* Source Detail Panel */}
          {source && (
            <div style={{
              width: '280px',
              backgroundColor: 'white',
              borderLeft: '1px solid #e5e7eb',
              padding: '16px',
              overflowY: 'auto'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px'
              }}>
                <h3 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: 0
                }}>
                  📄 Source Details
                </h3>
                <button
                  onClick={() => setSource(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '18px',
                    color: '#6b7280'
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '12px',
                flexWrap: 'wrap'
              }}>
                <span style={{
                  backgroundColor: '#eff6ff',
                  color: '#1e40af',
                  padding: '3px 10px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600'
                }}>
                  {source.regulator}
                </span>
                {source.date && (
                  <span style={{
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    padding: '3px 10px',
                    borderRadius: '20px',
                    fontSize: '12px'
                  }}>
                    {source.date}
                  </span>
                )}
              </div>

              {source.section && (
                <p style={{
                  fontSize: '12px',
                  color: '#6b7280',
                  margin: '0 0 12px 0'
                }}>
                  Section: {source.section}
                </p>
              )}

              <div style={{
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '13px',
                color: '#374151',
                lineHeight: '1.6'
              }}>
                {source.text_snippet ||
                 'No preview available'}
              </div>

              {source.relevance_score && (
                <div style={{
                  marginTop: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    Relevance:
                  </span>
                  <div style={{
                    flex: 1,
                    height: '6px',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${source.relevance_score * 100}%`,
                      backgroundColor: '#1e40af',
                      borderRadius: '3px'
                    }} />
                  </div>
                  <span style={{
                    fontSize: '12px',
                    color: '#1e40af',
                    fontWeight: '600'
                  }}>
                    {Math.round(
                      source.relevance_score * 100
                    )}%
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}