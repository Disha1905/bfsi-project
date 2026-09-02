import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Sample Data ───────────────────────────────────────────────
const CIRCULARS = [
  {
    id: 1,
    circular_no: 'RBI/2026/101',
    regulator: 'RBI',
    title: 'Updated KYC Guidelines for Digital Banking',
    date: '01 Sep 2026',
    category: 'KYC & AML',
    severity: 'High',
    status: 'Active',
    summary: 'RBI has updated KYC requirements for digital banking customers. All banks must comply within 90 days.',
    affected: 'All Scheduled Commercial Banks'
  },
  {
    id: 2,
    circular_no: 'SEBI/HO/2026/089',
    regulator: 'SEBI',
    title: 'New Disclosure Requirements for Listed Companies',
    date: '30 Aug 2026',
    category: 'Reporting & Disclosure',
    severity: 'Medium',
    status: 'Active',
    summary: 'SEBI mandates enhanced disclosure of related party transactions for all listed entities.',
    affected: 'All Listed Companies'
  },
  {
    id: 3,
    circular_no: 'IRDAI/2026/045',
    regulator: 'IRDAI',
    title: 'Insurance Policyholder Grievance Redressal',
    date: '28 Aug 2026',
    category: 'Operational Requirement',
    severity: 'Low',
    status: 'Active',
    summary: 'IRDAI updates grievance redressal mechanism for insurance policyholders.',
    affected: 'All Insurance Companies'
  },
  {
    id: 4,
    circular_no: 'RBI/2026/098',
    regulator: 'RBI',
    title: 'Cybersecurity Framework for Banks',
    date: '25 Aug 2026',
    category: 'Technology & Cybersecurity',
    severity: 'Critical',
    status: 'Active',
    summary: 'RBI issues comprehensive cybersecurity framework. Immediate compliance required.',
    affected: 'All Banks and NBFCs'
  },
  {
    id: 5,
    circular_no: 'AMFI/2026/034',
    regulator: 'AMFI',
    title: 'Mutual Fund Expense Ratio Guidelines',
    date: '20 Aug 2026',
    category: 'Risk Management',
    severity: 'Medium',
    status: 'Active',
    summary: 'AMFI revises expense ratio caps for mutual fund schemes.',
    affected: 'All AMCs'
  },
  {
    id: 6,
    circular_no: 'SEBI/HO/2026/076',
    regulator: 'SEBI',
    title: 'Insider Trading Prevention Guidelines',
    date: '15 Aug 2026',
    category: 'Penalty & Enforcement',
    severity: 'High',
    status: 'Active',
    summary: 'SEBI strengthens insider trading regulations with stricter penalties.',
    affected: 'Listed Companies & Market Intermediaries'
  },
]

const REGULATORS = ['All', 'RBI', 'SEBI', 'IRDAI', 'AMFI']
const SEVERITIES = ['All', 'Critical', 'High', 'Medium', 'Low']
const CATEGORIES = [
  'All',
  'KYC & AML',
  'Reporting & Disclosure',
  'Operational Requirement',
  'Technology & Cybersecurity',
  'Risk Management',
  'Penalty & Enforcement',
]

// ── Severity Badge ────────────────────────────────────────────
function SeverityBadge({ severity }) {
  const colors = {
    Critical: { bg: '#faf5ff', color: '#7c3aed', border: '#e9d5ff' },
    High:     { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
    Medium:   { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
    Low:      { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
  }
  const c = colors[severity] || colors.Low
  return (
    <span style={{
      backgroundColor: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '600'
    }}>
      {severity}
    </span>
  )
}

// ── Regulator Badge ───────────────────────────────────────────
function RegBadge({ reg }) {
  return (
    <span style={{
      backgroundColor: '#eff6ff',
      color: '#1e40af',
      padding: '3px 10px',
      borderRadius: '4px',
      fontSize: '11px',
      fontWeight: '700'
    }}>
      {reg}
    </span>
  )
}

// ── Circular Detail Modal ─────────────────────────────────────
function CircularModal({ circular, onClose }) {
  if (!circular) return null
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
        padding: '32px',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '80vh',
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
              marginBottom: '8px'
            }}>
              <RegBadge reg={circular.regulator} />
              <SeverityBadge severity={circular.severity} />
            </div>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              margin: 0,
              lineHeight: '1.4'
            }}>
              {circular.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#6b7280',
              marginLeft: '16px'
            }}
          >
            ✕
          </button>
        </div>

        {/* Details */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '20px'
        }}>
          {[
            { label: 'Circular No', value: circular.circular_no },
            { label: 'Published Date', value: circular.date },
            { label: 'Category', value: circular.category },
            { label: 'Status', value: circular.status },
            { label: 'Affected Entities',
              value: circular.affected,
              full: true },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                gridColumn: item.full ? '1 / -1' : 'auto',
                backgroundColor: '#f9fafb',
                padding: '12px',
                borderRadius: '8px'
              }}
            >
              <p style={{
                fontSize: '11px',
                color: '#6b7280',
                margin: '0 0 4px 0',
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

        {/* Summary */}
        <div style={{
          backgroundColor: '#eff6ff',
          border: '1px solid #bfdbfe',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '20px'
        }}>
          <p style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#1e40af',
            margin: '0 0 8px 0'
          }}>
            🤖 AI Summary
          </p>
          <p style={{
            fontSize: '14px',
            color: '#1f2937',
            margin: 0,
            lineHeight: '1.6'
          }}>
            {circular.summary}
          </p>
        </div>

        {/* Actions */}
        <div style={{
          display: 'flex',
          gap: '12px'
        }}>
          <button style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#1e40af',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer'
          }}>
            📥 Download PDF
          </button>
          <button style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#f0fdf4',
            color: '#16a34a',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer'
          }}>
            ✅ Create Task
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function CircularLibrary() {
  const [search,    setSearch]    = useState('')
  const [regFilter, setRegFilter] = useState('All')
  const [sevFilter, setSevFilter] = useState('All')
  const [catFilter, setCatFilter] = useState('All')
  const [selected,  setSelected]  = useState(null)

  // Filter circulars
  const filtered = CIRCULARS.filter(c => {
    const matchSearch =
      c.title.toLowerCase()
        .includes(search.toLowerCase()) ||
      c.circular_no.toLowerCase()
        .includes(search.toLowerCase())
    const matchReg =
      regFilter === 'All' || c.regulator === regFilter
    const matchSev =
      sevFilter === 'All' || c.severity === sevFilter
    const matchCat =
      catFilter === 'All' || c.category === catFilter
    return matchSearch && matchReg &&
           matchSev && matchCat
  })

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />

      <div style={{
        marginLeft: '240px',
        flex: 1,
        minHeight: '100vh',
        backgroundColor: '#f9fafb'
      }}>
        <Navbar title="Circular Library" />

        <div style={{ padding: '24px' }}>

          {/* Header Stats */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: 'Total Circulars',
                value: CIRCULARS.length,
                icon: '📄', color: '#1e40af' },
              { label: 'Critical',
                value: CIRCULARS.filter(
                  c => c.severity === 'Critical'
                ).length,
                icon: '🚨', color: '#7c3aed' },
              { label: 'High Priority',
                value: CIRCULARS.filter(
                  c => c.severity === 'High'
                ).length,
                icon: '⚠️', color: '#dc2626' },
              { label: 'This Month',
                value: 4,
                icon: '📅', color: '#16a34a' },
            ].map((stat, i) => (
              <div key={i} style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '16px 20px',
                border: '1px solid #e5e7eb',
                flex: 1,
                minWidth: '140px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{ fontSize: '24px' }}>
                  {stat.icon}
                </span>
                <div>
                  <p style={{
                    fontSize: '22px',
                    fontWeight: 'bold',
                    color: stat.color,
                    margin: 0
                  }}>
                    {stat.value}
                  </p>
                  <p style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Search & Filters */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid #e5e7eb',
            marginBottom: '16px'
          }}>

            {/* Search Bar */}
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Search by title or circular number..."
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                marginBottom: '12px',
                boxSizing: 'border-box'
              }}
            />

            {/* Filter Row */}
            <div style={{
              display: 'flex',
              gap: '16px',
              flexWrap: 'wrap'
            }}>

              {/* Regulator Filter */}
              <div>
                <p style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  margin: '0 0 6px 0',
                  fontWeight: '600'
                }}>
                  REGULATOR
                </p>
                <div style={{
                  display: 'flex',
                  gap: '6px'
                }}>
                  {REGULATORS.map(r => (
                    <button
                      key={r}
                      onClick={() => setRegFilter(r)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor:
                          regFilter === r
                          ? '#1e40af'
                          : '#f3f4f6',
                        color:
                          regFilter === r
                          ? 'white'
                          : '#374151',
                        fontSize: '12px',
                        fontWeight:
                          regFilter === r
                          ? '600' : '400',
                        cursor: 'pointer'
                      }}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Severity Filter */}
              <div>
                <p style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  margin: '0 0 6px 0',
                  fontWeight: '600'
                }}>
                  SEVERITY
                </p>
                <div style={{
                  display: 'flex',
                  gap: '6px'
                }}>
                  {SEVERITIES.map(s => (
                    <button
                      key={s}
                      onClick={() => setSevFilter(s)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor:
                          sevFilter === s
                          ? '#1e40af'
                          : '#f3f4f6',
                        color:
                          sevFilter === s
                          ? 'white'
                          : '#374151',
                        fontSize: '12px',
                        fontWeight:
                          sevFilter === s
                          ? '600' : '400',
                        cursor: 'pointer'
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Results Count */}
          <p style={{
            fontSize: '13px',
            color: '#6b7280',
            marginBottom: '12px'
          }}>
            Showing {filtered.length} of {CIRCULARS.length} circulars
          </p>

          {/* Circular Cards */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            {filtered.length === 0 ? (
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '40px',
                textAlign: 'center',
                border: '1px solid #e5e7eb'
              }}>
                <p style={{
                  fontSize: '40px',
                  margin: '0 0 12px 0'
                }}>
                  🔍
                </p>
                <p style={{
                  fontSize: '16px',
                  color: '#6b7280',
                  margin: 0
                }}>
                  No circulars found!
                  Try different filters.
                </p>
              </div>
            ) : (
              filtered.map(c => (
                <div
                  key={c.id}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    border: '1px solid #e5e7eb',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                  }}
                  onClick={() => setSelected(c)}
                  onMouseEnter={e => {
                    e.currentTarget.style.boxShadow =
                      '0 4px 12px rgba(0,0,0,0.1)'
                    e.currentTarget.style.borderColor =
                      '#bfdbfe'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow =
                      '0 1px 3px rgba(0,0,0,0.05)'
                    e.currentTarget.style.borderColor =
                      '#e5e7eb'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '16px'
                  }}>

                    {/* Left Side */}
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                        marginBottom: '8px',
                        flexWrap: 'wrap'
                      }}>
                        <RegBadge reg={c.regulator} />
                        <SeverityBadge
                          severity={c.severity}
                        />
                        <span style={{
                          fontSize: '11px',
                          color: '#9ca3af'
                        }}>
                          {c.circular_no}
                        </span>
                      </div>

                      <h3 style={{
                        fontSize: '15px',
                        fontWeight: '600',
                        color: '#1f2937',
                        margin: '0 0 8px 0',
                        lineHeight: '1.4'
                      }}>
                        {c.title}
                      </h3>

                      <p style={{
                        fontSize: '13px',
                        color: '#6b7280',
                        margin: '0 0 8px 0',
                        lineHeight: '1.5'
                      }}>
                        {c.summary}
                      </p>

                      <div style={{
                        display: 'flex',
                        gap: '16px',
                        flexWrap: 'wrap'
                      }}>
                        <span style={{
                          fontSize: '12px',
                          color: '#6b7280'
                        }}>
                          📅 {c.date}
                        </span>
                        <span style={{
                          fontSize: '12px',
                          color: '#6b7280'
                        }}>
                          🏷️ {c.category}
                        </span>
                        <span style={{
                          fontSize: '12px',
                          color: '#6b7280'
                        }}>
                          🏦 {c.affected}
                        </span>
                      </div>
                    </div>

                    {/* Right Side */}
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      alignItems: 'flex-end'
                    }}>
                      <span style={{
                        backgroundColor: '#f0fdf4',
                        color: '#16a34a',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}>
                        {c.status}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#1e40af',
                        fontWeight: '500'
                      }}>
                        View Details →
                      </span>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <CircularModal
          circular={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}