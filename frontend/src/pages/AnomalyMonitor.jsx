import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Sample Transaction Data ───────────────────────────────────
const TRANSACTIONS = [
  {
    id: 'TXN001',
    date: '2026-09-02 09:23:14',
    amount: 4500000,
    type: 'Wire Transfer',
    party: 'XYZ Corp Ltd',
    account: 'ACC-4821',
    anomaly_score: 92,
    flag_level: 'Critical',
    shap_factors: [
      { feature: 'Transaction Amount', impact: 35 },
      { feature: 'Counterparty Concentration', impact: 28 },
      { feature: 'Time of Day', impact: 18 },
      { feature: 'Frequency 7d', impact: 11 },
    ],
    status: 'Under Investigation'
  },
  {
    id: 'TXN002',
    date: '2026-09-02 11:45:32',
    amount: 850000,
    type: 'NEFT',
    party: 'ABC Trading Co',
    account: 'ACC-7234',
    anomaly_score: 78,
    flag_level: 'Alert',
    shap_factors: [
      { feature: 'Deviation from 30d Avg', impact: 42 },
      { feature: 'Cross Account Velocity', impact: 22 },
      { feature: 'Transaction Amount', impact: 14 },
    ],
    status: 'Pending Review'
  },
  {
    id: 'TXN003',
    date: '2026-09-02 14:12:08',
    amount: 125000,
    type: 'RTGS',
    party: 'PQR Enterprises',
    account: 'ACC-9156',
    anomaly_score: 45,
    flag_level: 'Watch',
    shap_factors: [
      { feature: 'Frequency 7d', impact: 28 },
      { feature: 'Time of Day', impact: 17 },
    ],
    status: 'Monitoring'
  },
  {
    id: 'TXN004',
    date: '2026-09-02 15:30:45',
    amount: 25000,
    type: 'IMPS',
    party: 'Individual - Raj Kumar',
    account: 'ACC-3847',
    anomaly_score: 12,
    flag_level: 'Normal',
    shap_factors: [
      { feature: 'Transaction Amount', impact: 5 },
    ],
    status: 'Clear'
  },
  {
    id: 'TXN005',
    date: '2026-09-01 22:15:33',
    amount: 2100000,
    type: 'Wire Transfer',
    party: 'Offshore Holdings LLC',
    account: 'ACC-6612',
    anomaly_score: 88,
    flag_level: 'Critical',
    shap_factors: [
      { feature: 'Time of Day', impact: 38 },
      { feature: 'Transaction Amount', impact: 30 },
      { feature: 'Counterparty Concentration', impact: 20 },
    ],
    status: 'Escalated'
  },
  {
    id: 'TXN006',
    date: '2026-09-01 16:44:21',
    amount: 340000,
    type: 'NEFT',
    party: 'DEF Solutions',
    account: 'ACC-2291',
    anomaly_score: 55,
    flag_level: 'Alert',
    shap_factors: [
      { feature: 'Deviation from 30d Avg', impact: 32 },
      { feature: 'Frequency 7d', impact: 23 },
    ],
    status: 'False Positive'
  },
]

// ── Helper Functions ──────────────────────────────────────────
const formatAmount = (amount) => {
  if (amount >= 10000000)
    return `₹${(amount/10000000).toFixed(1)}Cr`
  if (amount >= 100000)
    return `₹${(amount/100000).toFixed(1)}L`
  return `₹${amount.toLocaleString('en-IN')}`
}

const getFlagColors = (flag) => {
  const colors = {
    Critical: { bg: '#faf5ff', color: '#7c3aed',
                border: '#e9d5ff' },
    Alert:    { bg: '#fef2f2', color: '#dc2626',
                border: '#fecaca' },
    Watch:    { bg: '#fffbeb', color: '#d97706',
                border: '#fde68a' },
    Normal:   { bg: '#f0fdf4', color: '#16a34a',
                border: '#bbf7d0' },
  }
  return colors[flag] || colors.Normal
}

const getScoreColor = (score) => {
  if (score >= 75) return '#7c3aed'
  if (score >= 50) return '#dc2626'
  if (score >= 25) return '#d97706'
  return '#16a34a'
}

// ── Flag Badge ────────────────────────────────────────────────
function FlagBadge({ flag }) {
  const c = getFlagColors(flag)
  return (
    <span style={{
      backgroundColor: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '700'
    }}>
      {flag === 'Critical' && '🚨 '}
      {flag === 'Alert' && '⚠️ '}
      {flag === 'Watch' && '👁️ '}
      {flag === 'Normal' && '✅ '}
      {flag}
    </span>
  )
}

// ── Score Bar ─────────────────────────────────────────────────
function ScoreBar({ score }) {
  const color = getScoreColor(score)
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }}>
      <div style={{
        width: '80px',
        height: '8px',
        backgroundColor: '#f3f4f6',
        borderRadius: '4px',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${score}%`,
          backgroundColor: color,
          borderRadius: '4px'
        }} />
      </div>
      <span style={{
        fontSize: '13px',
        fontWeight: '700',
        color: color,
        minWidth: '28px'
      }}>
        {score}
      </span>
    </div>
  )
}

// ── SHAP Chart ────────────────────────────────────────────────
function ShapChart({ factors }) {
  const maxImpact = Math.max(
    ...factors.map(f => Math.abs(f.impact))
  )
  return (
    <div>
      <p style={{
        fontSize: '12px',
        fontWeight: '600',
        color: '#6b7280',
        margin: '0 0 12px 0',
        textTransform: 'uppercase'
      }}>
        Risk Factor Breakdown (SHAP)
      </p>
      {factors.map((f, i) => (
        <div key={i} style={{
          marginBottom: '10px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '4px'
          }}>
            <span style={{
              fontSize: '12px',
              color: '#374151'
            }}>
              {f.feature}
            </span>
            <span style={{
              fontSize: '12px',
              fontWeight: '700',
              color: '#dc2626'
            }}>
              +{f.impact}
            </span>
          </div>
          <div style={{
            height: '6px',
            backgroundColor: '#f3f4f6',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${(f.impact / maxImpact) * 100}%`,
              backgroundColor: '#dc2626',
              borderRadius: '3px'
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Transaction Detail Modal ──────────────────────────────────
function TransactionModal({ txn, onClose, onMark }) {
  if (!txn) return null

  const c = getFlagColors(txn.flag_level)

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '28px',
        maxWidth: '580px',
        width: '100%',
        maxHeight: '85vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>

        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '20px'
        }}>
          <div>
            <div style={{
              display: 'flex',
              gap: '8px',
              marginBottom: '6px'
            }}>
              <FlagBadge flag={txn.flag_level} />
              <span style={{
                backgroundColor: '#f3f4f6',
                color: '#374151',
                padding: '3px 10px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: '600'
              }}>
                {txn.status}
              </span>
            </div>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              margin: 0
            }}>
              Transaction {txn.id}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#6b7280'
            }}
          >
            ✕
          </button>
        </div>

        {/* Anomaly Score */}
        <div style={{
          backgroundColor: c.bg,
          border: `1px solid ${c.border}`,
          borderRadius: '10px',
          padding: '16px',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          <p style={{
            fontSize: '12px',
            color: '#6b7280',
            margin: '0 0 4px 0',
            fontWeight: '600'
          }}>
            ANOMALY SCORE
          </p>
          <p style={{
            fontSize: '42px',
            fontWeight: 'bold',
            color: c.color,
            margin: 0
          }}>
            {txn.anomaly_score}
            <span style={{
              fontSize: '18px',
              color: '#6b7280'
            }}>
              /100
            </span>
          </p>
        </div>

        {/* Transaction Details */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
          marginBottom: '20px'
        }}>
          {[
            { label: 'Amount',
              value: formatAmount(txn.amount) },
            { label: 'Type',
              value: txn.type },
            { label: 'Party',
              value: txn.party },
            { label: 'Account',
              value: txn.account },
            { label: 'Date & Time',
              value: txn.date,
              full: true },
          ].map((item, i) => (
            <div key={i} style={{
              gridColumn: item.full
                ? '1 / -1' : 'auto',
              backgroundColor: '#f9fafb',
              padding: '10px 14px',
              borderRadius: '8px'
            }}>
              <p style={{
                fontSize: '11px',
                color: '#6b7280',
                margin: '0 0 3px 0',
                fontWeight: '600',
                textTransform: 'uppercase'
              }}>
                {item.label}
              </p>
              <p style={{
                fontSize: '14px',
                color: '#1f2937',
                margin: 0,
                fontWeight: '500'
              }}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* SHAP Explanation */}
        <div style={{
          backgroundColor: '#f9fafb',
          borderRadius: '10px',
          padding: '16px',
          marginBottom: '20px'
        }}>
          <ShapChart factors={txn.shap_factors} />
        </div>

        {/* Action Buttons */}
        <div>
          <p style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#6b7280',
            margin: '0 0 10px 0',
            textTransform: 'uppercase'
          }}>
            Mark As:
          </p>
          <div style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: '✅ False Positive',
                color: '#16a34a',
                bg: '#f0fdf4' },
              { label: '🚨 Genuine Alert',
                color: '#dc2626',
                bg: '#fef2f2' },
              { label: '🔍 Investigate',
                color: '#7c3aed',
                bg: '#faf5ff' },
              { label: '⬆️ Escalate',
                color: '#ea580c',
                bg: '#fff7ed' },
            ].map((btn, i) => (
              <button
                key={i}
                onClick={() => {
                  onMark(txn.id, btn.label)
                  onClose()
                }}
                style={{
                  padding: '8px 14px',
                  backgroundColor: btn.bg,
                  color: btn.color,
                  border: `1px solid ${btn.color}40`,
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function AnomalyMonitor() {
  const [transactions, setTransactions] =
    useState(TRANSACTIONS)
  const [selected, setSelected]   = useState(null)
  const [flagFilter, setFlagFilter] = useState('All')
  const [search, setSearch]         = useState('')

  const flags = [
    'All', 'Critical', 'Alert', 'Watch', 'Normal'
  ]

  // Filter
  const filtered = transactions.filter(t => {
    const matchFlag =
      flagFilter === 'All' ||
      t.flag_level === flagFilter
    const matchSearch =
      t.id.toLowerCase()
        .includes(search.toLowerCase()) ||
      t.party.toLowerCase()
        .includes(search.toLowerCase())
    return matchFlag && matchSearch
  })

  // Stats
  const stats = {
    critical: transactions.filter(
      t => t.flag_level === 'Critical'
    ).length,
    alert: transactions.filter(
      t => t.flag_level === 'Alert'
    ).length,
    watch: transactions.filter(
      t => t.flag_level === 'Watch'
    ).length,
    total: transactions.length
  }

  const handleMark = (id, status) => {
    setTransactions(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, status }
          : t
      )
    )
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />

      <div style={{
        marginLeft: '240px',
        flex: 1,
        minHeight: '100vh',
        backgroundColor: '#f9fafb'
      }}>
        <Navbar title="Anomaly Monitor" />

        <div style={{ padding: '24px' }}>

          {/* Stats Row */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: 'Total Flagged',
                value: stats.total,
                icon: '🔍',
                color: '#1e40af',
                bg: '#eff6ff' },
              { label: 'Critical',
                value: stats.critical,
                icon: '🚨',
                color: '#7c3aed',
                bg: '#faf5ff' },
              { label: 'Alert',
                value: stats.alert,
                icon: '⚠️',
                color: '#dc2626',
                bg: '#fef2f2' },
              { label: 'Watch',
                value: stats.watch,
                icon: '👁️',
                color: '#d97706',
                bg: '#fffbeb' },
            ].map((s, i) => (
              <div key={i} style={{
                flex: 1,
                minWidth: '140px',
                backgroundColor: s.bg,
                borderRadius: '12px',
                padding: '16px 20px',
                border: '1px solid #e5e7eb',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{
                  fontSize: '28px'
                }}>
                  {s.icon}
                </span>
                <div>
                  <p style={{
                    fontSize: '26px',
                    fontWeight: 'bold',
                    color: s.color,
                    margin: 0
                  }}>
                    {s.value}
                  </p>
                  <p style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {s.label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Search & Filter */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid #e5e7eb',
            marginBottom: '16px',
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Search by ID or party name..."
              style={{
                flex: 1,
                minWidth: '200px',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
            />
            <div style={{
              display: 'flex',
              gap: '6px'
            }}>
              {flags.map(f => (
                <button
                  key={f}
                  onClick={() => setFlagFilter(f)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '20px',
                    border: 'none',
                    backgroundColor:
                      flagFilter === f
                      ? '#1e40af'
                      : '#f3f4f6',
                    color:
                      flagFilter === f
                      ? 'white'
                      : '#374151',
                    fontSize: '12px',
                    fontWeight:
                      flagFilter === f
                      ? '600' : '400',
                    cursor: 'pointer'
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Transactions Table */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            overflow: 'hidden'
          }}>

            {/* Table Header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns:
                '100px 1fr 120px 100px 120px 100px 120px',
              gap: '16px',
              padding: '12px 20px',
              backgroundColor: '#f9fafb',
              borderBottom: '1px solid #e5e7eb'
            }}>
              {[
                'TXN ID', 'Party / Type',
                'Amount', 'Anomaly Score',
                'Flag Level', 'Status', 'Action'
              ].map((h, i) => (
                <span key={i} style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  color: '#6b7280',
                  textTransform: 'uppercase'
                }}>
                  {h}
                </span>
              ))}
            </div>

            {/* Table Rows */}
            {filtered.length === 0 ? (
              <div style={{
                padding: '40px',
                textAlign: 'center',
                color: '#6b7280'
              }}>
                No transactions found!
              </div>
            ) : (
              filtered.map((txn, i) => (
                <div
                  key={txn.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      '100px 1fr 120px 100px 120px 100px 120px',
                    gap: '16px',
                    padding: '14px 20px',
                    borderBottom:
                      i < filtered.length - 1
                      ? '1px solid #f3f4f6'
                      : 'none',
                    alignItems: 'center',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style
                      .backgroundColor = '#f9fafb'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style
                      .backgroundColor = 'white'
                  }}
                >
                  {/* TXN ID */}
                  <span style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#1e40af',
                    fontFamily: 'monospace'
                  }}>
                    {txn.id}
                  </span>

                  {/* Party */}
                  <div>
                    <p style={{
                      fontSize: '13px',
                      fontWeight: '500',
                      color: '#1f2937',
                      margin: 0
                    }}>
                      {txn.party}
                    </p>
                    <p style={{
                      fontSize: '11px',
                      color: '#6b7280',
                      margin: '2px 0 0 0'
                    }}>
                      {txn.type} •
                      {txn.date.split(' ')[0]}
                    </p>
                  </div>

                  {/* Amount */}
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: '#1f2937'
                  }}>
                    {formatAmount(txn.amount)}
                  </span>

                  {/* Score */}
                  <ScoreBar score={txn.anomaly_score} />

                  {/* Flag */}
                  <FlagBadge flag={txn.flag_level} />

                  {/* Status */}
                  <span style={{
                    fontSize: '11px',
                    color: '#6b7280',
                    fontWeight: '500'
                  }}>
                    {txn.status}
                  </span>

                  {/* Action */}
                  <button
                    onClick={() => setSelected(txn)}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#eff6ff',
                      color: '#1e40af',
                      border: '1px solid #bfdbfe',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    View →
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Export Button */}
          <div style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'flex-end'
          }}>
            <button style={{
              padding: '10px 20px',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              📥 Export to CSV
            </button>
          </div>

        </div>
      </div>

      {/* Transaction Detail Modal */}
      {selected && (
        <TransactionModal
          txn={selected}
          onClose={() => setSelected(null)}
          onMark={handleMark}
        />
      )}
    </div>
  )
}