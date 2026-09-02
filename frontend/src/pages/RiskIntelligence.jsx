import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Risk Score Gauge ──────────────────────────────────────────
function RiskGauge({ score }) {
  const getColor = (s) => {
    if (s < 25) return '#16a34a'
    if (s < 50) return '#d97706'
    if (s < 75) return '#ea580c'
    return '#dc2626'
  }
  const getLabel = (s) => {
    if (s < 25) return 'Low Risk'
    if (s < 50) return 'Medium Risk'
    if (s < 75) return 'High Risk'
    return 'Critical Risk'
  }
  const color = getColor(score)

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        width: '180px',
        height: '180px',
        borderRadius: '50%',
        border: `16px solid ${color}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto',
        backgroundColor: color + '10',
        boxShadow: `0 0 30px ${color}30`
      }}>
        <span style={{
          fontSize: '42px',
          fontWeight: 'bold',
          color: color
        }}>
          {score}
        </span>
        <span style={{
          fontSize: '14px',
          color: '#6b7280'
        }}>
          out of 100
        </span>
      </div>
      <p style={{
        marginTop: '16px',
        fontSize: '18px',
        fontWeight: '700',
        color: color
      }}>
        {getLabel(score)}
      </p>
    </div>
  )
}

// ── SHAP Bar ──────────────────────────────────────────────────
function ShapBar({ label, value, maxValue }) {
  const isPositive = value > 0
  const width = Math.abs(value / maxValue) * 100
  const color = isPositive ? '#dc2626' : '#16a34a'

  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '4px'
      }}>
        <span style={{
          fontSize: '13px',
          color: '#374151',
          fontWeight: '500'
        }}>
          {label}
        </span>
        <span style={{
          fontSize: '13px',
          fontWeight: '700',
          color: color
        }}>
          {isPositive ? '+' : ''}{value}
        </span>
      </div>
      <div style={{
        height: '8px',
        backgroundColor: '#f3f4f6',
        borderRadius: '4px',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${width}%`,
          backgroundColor: color,
          borderRadius: '4px',
          transition: 'width 0.5s ease'
        }} />
      </div>
    </div>
  )
}

// ── Trend Chart ───────────────────────────────────────────────
function TrendChart({ data }) {
  const max = Math.max(...data.map(d => d.score))
  const min = Math.min(...data.map(d => d.score))
  const range = max - min || 1
  const height = 120
  const width = 400

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 40) + 20
    const y = height - ((d.score - min) / range) *
      (height - 20) - 10
    return `${x},${y}`
  }).join(' ')

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg
        width={width}
        height={height + 30}
        style={{ display: 'block' }}
      >
        {/* Grid Lines */}
        {[0, 25, 50, 75, 100].map(v => {
          const y = height - ((v - min) / range) *
            (height - 20) - 10
          if (y < 0 || y > height) return null
          return (
            <g key={v}>
              <line
                x1="20" y1={y}
                x2={width - 20} y2={y}
                stroke="#f3f4f6"
                strokeWidth="1"
              />
              <text
                x="14" y={y + 4}
                fontSize="9"
                fill="#9ca3af"
                textAnchor="end"
              >
                {v}
              </text>
            </g>
          )
        })}

        {/* Line */}
        <polyline
          points={points}
          fill="none"
          stroke="#1e40af"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Area */}
        <polygon
          points={`20,${height} ${points} ${width - 20},${height}`}
          fill="#1e40af"
          fillOpacity="0.08"
        />

        {/* Dots */}
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) *
            (width - 40) + 20
          const y = height -
            ((d.score - min) / range) *
            (height - 20) - 10
          return (
            <g key={i}>
              <circle
                cx={x} cy={y} r="4"
                fill="#1e40af"
              />
              <text
                x={x} y={height + 20}
                fontSize="9"
                fill="#9ca3af"
                textAnchor="middle"
              >
                {d.month}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function RiskIntelligence() {
  const [activeTab, setActiveTab] = useState('overview')

  const riskScore = 45

  const shapFactors = [
    { label: 'Overdue Deadlines',
      value: 18, maxValue: 30 },
    { label: 'Days Since Last Audit',
      value: 12, maxValue: 30 },
    { label: 'Open Obligations',
      value: 8, maxValue: 30 },
    { label: 'Penalty History',
      value: 5, maxValue: 30 },
    { label: 'Training Completion',
      value: -10, maxValue: 30 },
    { label: 'Circular Compliance',
      value: -8, maxValue: 30 },
    { label: 'Anomaly Flag Rate',
      value: 6, maxValue: 30 },
  ]

  const trendData = [
    { month: 'Mar', score: 65 },
    { month: 'Apr', score: 58 },
    { month: 'May', score: 62 },
    { month: 'Jun', score: 55 },
    { month: 'Jul', score: 50 },
    { month: 'Aug', score: 48 },
    { month: 'Sep', score: 45 },
  ]

  const recommendations = [
    {
      icon: '🚨',
      priority: 'Critical',
      color: '#dc2626',
      title: 'Resolve Overdue Deadlines',
      description: 'You have 3 overdue compliance deadlines. Address immediately to reduce risk score by ~18 points.',
      action: 'Go to Task Manager'
    },
    {
      icon: '📋',
      priority: 'High',
      color: '#ea580c',
      title: 'Schedule Compliance Audit',
      description: 'Last audit was 95 days ago. Schedule immediately to reduce risk by ~12 points.',
      action: 'Schedule Audit'
    },
    {
      icon: '📚',
      priority: 'Medium',
      color: '#d97706',
      title: 'Complete Staff Training',
      description: 'Only 65% of staff completed compliance training. Target 90% to reduce risk.',
      action: 'View Training'
    },
    {
      icon: '🔍',
      priority: 'Low',
      color: '#16a34a',
      title: 'Review Flagged Transactions',
      description: 'Review 4 flagged transactions in anomaly monitor to clear pending alerts.',
      action: 'View Anomalies'
    },
  ]

  const departmentRisks = [
    { dept: 'KYC & Onboarding',
      score: 72, trend: '↑' },
    { dept: 'AML & Compliance',
      score: 45, trend: '↓' },
    { dept: 'IT & Cybersecurity',
      score: 58, trend: '→' },
    { dept: 'Risk Management',
      score: 35, trend: '↓' },
    { dept: 'Audit & Reporting',
      score: 28, trend: '↓' },
  ]

  const getRiskColor = (score) => {
    if (score < 25) return '#16a34a'
    if (score < 50) return '#d97706'
    if (score < 75) return '#ea580c'
    return '#dc2626'
  }

  const tabs = [
    { key: 'overview',  label: '📊 Overview'  },
    { key: 'factors',   label: '🔍 Risk Factors' },
    { key: 'trend',     label: '📈 Trend'     },
    { key: 'recommend', label: '💡 Actions'   },
  ]

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />

      <div style={{
        marginLeft: '240px',
        flex: 1,
        minHeight: '100vh',
        backgroundColor: '#f9fafb'
      }}>
        <Navbar title="Risk Intelligence" />

        <div style={{ padding: '24px' }}>

          {/* Top Stats */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: 'Risk Score',
                value: '45/100',
                icon: '⚠️',
                color: '#d97706',
                bg: '#fffbeb' },
              { label: 'Risk Level',
                value: 'Medium',
                icon: '🎯',
                color: '#d97706',
                bg: '#fffbeb' },
              { label: 'Improvement',
                value: '-20pts',
                icon: '📉',
                color: '#16a34a',
                bg: '#f0fdf4' },
              { label: 'Next Review',
                value: '15 Sep',
                icon: '📅',
                color: '#1e40af',
                bg: '#eff6ff' },
            ].map((s, i) => (
              <div key={i} style={{
                flex: 1,
                minWidth: '150px',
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
                    fontSize: '22px',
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

          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '4px',
            marginBottom: '20px',
            backgroundColor: 'white',
            padding: '4px',
            borderRadius: '10px',
            border: '1px solid #e5e7eb',
            width: 'fit-content'
          }}>
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor:
                    activeTab === tab.key
                    ? '#1e40af'
                    : 'transparent',
                  color:
                    activeTab === tab.key
                    ? 'white'
                    : '#6b7280',
                  fontSize: '13px',
                  fontWeight:
                    activeTab === tab.key
                    ? '600' : '400',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 2fr',
              gap: '16px'
            }}>

              {/* Gauge */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px'
              }}>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: 0,
                  alignSelf: 'flex-start'
                }}>
                  ⚠️ Overall Risk Score
                </h3>
                <RiskGauge score={riskScore} />
                <div style={{
                  width: '100%',
                  backgroundColor: '#fff7ed',
                  borderRadius: '8px',
                  padding: '12px',
                  border: '1px solid #fed7aa'
                }}>
                  <p style={{
                    fontSize: '12px',
                    color: '#ea580c',
                    margin: '0 0 4px 0',
                    fontWeight: '600'
                  }}>
                    Main Risk Driver:
                  </p>
                  <p style={{
                    fontSize: '13px',
                    color: '#1f2937',
                    margin: 0
                  }}>
                    3 overdue compliance deadlines
                  </p>
                </div>
              </div>

              {/* Department Heatmap */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: '0 0 16px 0'
                }}>
                  🏢 Department Risk Heatmap
                </h3>
                {departmentRisks.map((d, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '14px'
                  }}>
                    <span style={{
                      fontSize: '13px',
                      color: '#374151',
                      width: '180px',
                      flexShrink: 0
                    }}>
                      {d.dept}
                    </span>
                    <div style={{
                      flex: 1,
                      height: '10px',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '5px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${d.score}%`,
                        backgroundColor:
                          getRiskColor(d.score),
                        borderRadius: '5px',
                        transition: 'width 0.5s'
                      }} />
                    </div>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '700',
                      color: getRiskColor(d.score),
                      width: '30px'
                    }}>
                      {d.score}
                    </span>
                    <span style={{
                      fontSize: '16px',
                      color: d.trend === '↑'
                        ? '#dc2626'
                        : d.trend === '↓'
                        ? '#16a34a'
                        : '#6b7280'
                    }}>
                      {d.trend}
                    </span>
                  </div>
                ))}

                {/* Legend */}
                <div style={{
                  display: 'flex',
                  gap: '16px',
                  marginTop: '16px',
                  paddingTop: '12px',
                  borderTop: '1px solid #f3f4f6'
                }}>
                  {[
                    { color: '#16a34a', label: 'Low (<25)' },
                    { color: '#d97706', label: 'Medium (25-50)' },
                    { color: '#ea580c', label: 'High (50-75)' },
                    { color: '#dc2626', label: 'Critical (>75)' },
                  ].map((l, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <div style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '2px',
                        backgroundColor: l.color
                      }} />
                      <span style={{
                        fontSize: '11px',
                        color: '#6b7280'
                      }}>
                        {l.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FACTORS TAB */}
          {activeTab === 'factors' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px'
            }}>

              {/* SHAP Waterfall */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: '0 0 8px 0'
                }}>
                  🔍 Risk Factor Analysis (SHAP)
                </h3>
                <p style={{
                  fontSize: '12px',
                  color: '#6b7280',
                  margin: '0 0 16px 0'
                }}>
                  Red = increases risk •
                  Green = reduces risk
                </p>
                {shapFactors.map((f, i) => (
                  <ShapBar
                    key={i}
                    label={f.label}
                    value={f.value}
                    maxValue={f.maxValue}
                  />
                ))}
              </div>

              {/* Factor Details */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: '0 0 16px 0'
                }}>
                  📊 Factor Details
                </h3>
                {[
                  { label: 'Overdue Deadlines',
                    current: '3',
                    target: '0',
                    impact: 'High' },
                  { label: 'Days Since Audit',
                    current: '95 days',
                    target: '<60 days',
                    impact: 'High' },
                  { label: 'Open Obligations',
                    current: '12',
                    target: '<5',
                    impact: 'Medium' },
                  { label: 'Training Completion',
                    current: '65%',
                    target: '90%',
                    impact: 'Medium' },
                  { label: 'Anomaly Flag Rate',
                    current: '4.2%',
                    target: '<2%',
                    impact: 'Low' },
                ].map((f, i) => (
                  <div key={i} style={{
                    padding: '12px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '8px',
                    marginBottom: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <p style={{
                        fontSize: '13px',
                        fontWeight: '600',
                        color: '#1f2937',
                        margin: 0
                      }}>
                        {f.label}
                      </p>
                      <p style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        margin: '2px 0 0 0'
                      }}>
                        Current: {f.current} •
                        Target: {f.target}
                      </p>
                    </div>
                    <span style={{
                      backgroundColor:
                        f.impact === 'High'
                        ? '#fee2e2'
                        : f.impact === 'Medium'
                        ? '#fffbeb'
                        : '#f0fdf4',
                      color:
                        f.impact === 'High'
                        ? '#dc2626'
                        : f.impact === 'Medium'
                        ? '#d97706'
                        : '#16a34a',
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: '600'
                    }}>
                      {f.impact} Impact
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TREND TAB */}
          {activeTab === 'trend' && (
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#1f2937',
                margin: '0 0 4px 0'
              }}>
                📈 Risk Score Trend
              </h3>
              <p style={{
                fontSize: '13px',
                color: '#6b7280',
                margin: '0 0 24px 0'
              }}>
                Last 7 months • Lower is better
              </p>

              <TrendChart data={trendData} />

              {/* Summary */}
              <div style={{
                display: 'flex',
                gap: '16px',
                marginTop: '24px',
                flexWrap: 'wrap'
              }}>
                {[
                  { label: 'Starting Score (Mar)',
                    value: '65', color: '#dc2626' },
                  { label: 'Current Score (Sep)',
                    value: '45', color: '#d97706' },
                  { label: 'Total Improvement',
                    value: '-20 pts', color: '#16a34a' },
                  { label: 'Trend',
                    value: '↓ Improving',
                    color: '#16a34a' },
                ].map((s, i) => (
                  <div key={i} style={{
                    flex: 1,
                    minWidth: '140px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '10px',
                    padding: '16px',
                    textAlign: 'center',
                    border: '1px solid #e5e7eb'
                  }}>
                    <p style={{
                      fontSize: '22px',
                      fontWeight: 'bold',
                      color: s.color,
                      margin: '0 0 4px 0'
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
                ))}
              </div>
            </div>
          )}

          {/* RECOMMENDATIONS TAB */}
          {activeTab === 'recommend' && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{
                backgroundColor: '#eff6ff',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid #bfdbfe',
                marginBottom: '8px'
              }}>
                <p style={{
                  fontSize: '14px',
                  color: '#1e40af',
                  margin: 0,
                  fontWeight: '500'
                }}>
                  🤖 AI Analysis: Following these
                  recommendations can reduce your
                  risk score from 45 to ~12
                  (Low Risk) within 30 days!
                </p>
              </div>

              {recommendations.map((r, i) => (
                <div key={i} style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #e5e7eb',
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'flex-start'
                }}>
                  <span style={{
                    fontSize: '32px',
                    flexShrink: 0
                  }}>
                    {r.icon}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '6px'
                    }}>
                      <h4 style={{
                        fontSize: '15px',
                        fontWeight: '700',
                        color: '#1f2937',
                        margin: 0
                      }}>
                        {r.title}
                      </h4>
                      <span style={{
                        backgroundColor:
                          r.color + '15',
                        color: r.color,
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: '700',
                        flexShrink: 0
                      }}>
                        {r.priority}
                      </span>
                    </div>
                    <p style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      margin: '0 0 12px 0',
                      lineHeight: '1.5'
                    }}>
                      {r.description}
                    </p>
                    <button style={{
                      padding: '8px 16px',
                      backgroundColor: '#1e40af',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}>
                      {r.action} →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}