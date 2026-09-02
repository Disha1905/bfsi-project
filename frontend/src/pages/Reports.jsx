import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Past Reports Data ─────────────────────────────────────────
const PAST_REPORTS = [
  {
    id: 'RPT001',
    title: 'Monthly Compliance Summary',
    type: 'Compliance Summary',
    generated: '2026-09-01 09:15:00',
    generated_by: 'Disha',
    size: '2.4 MB',
    status: 'Ready',
    pages: 24
  },
  {
    id: 'RPT002',
    title: 'Q2 Risk Assessment Report',
    type: 'Risk Assessment',
    generated: '2026-08-28 14:30:00',
    generated_by: 'Rahul Sharma',
    size: '3.8 MB',
    status: 'Ready',
    pages: 36
  },
  {
    id: 'RPT003',
    title: 'August Anomaly Detection Report',
    type: 'Anomaly Detection',
    generated: '2026-08-31 11:00:00',
    generated_by: 'Disha',
    size: '1.9 MB',
    status: 'Ready',
    pages: 18
  },
  {
    id: 'RPT004',
    title: 'RBI Circular Impact Analysis',
    type: 'Circular Impact',
    generated: '2026-08-25 16:45:00',
    generated_by: 'Priya Mehta',
    size: '1.2 MB',
    status: 'Ready',
    pages: 12
  },
  {
    id: 'RPT005',
    title: 'Q2 Audit Trail Report',
    type: 'Audit Trail',
    generated: '2026-08-20 10:00:00',
    generated_by: 'Admin',
    size: '4.5 MB',
    status: 'Ready',
    pages: 48
  },
]

// ── Report Types ──────────────────────────────────────────────
const REPORT_TYPES = [
  {
    id: 'compliance',
    title: 'Compliance Summary Report',
    icon: '📊',
    description: 'Complete overview of all compliance obligations, deadlines and completion status.',
    color: '#1e40af',
    bg: '#eff6ff',
    sections: [
      'Executive Summary',
      'Compliance Score Analysis',
      'Obligation Status',
      'Upcoming Deadlines',
      'AI Recommendations'
    ],
    estimatedPages: '20-30 pages'
  },
  {
    id: 'risk',
    title: 'Risk Assessment Report',
    icon: '⚠️',
    description: 'Detailed risk analysis with SHAP explanations, department heatmap and trend analysis.',
    color: '#d97706',
    bg: '#fffbeb',
    sections: [
      'Risk Score Summary',
      'SHAP Factor Analysis',
      'Department Heatmap',
      'Historical Trend',
      'Mitigation Recommendations'
    ],
    estimatedPages: '30-40 pages'
  },
  {
    id: 'anomaly',
    title: 'Anomaly Detection Report',
    icon: '🔍',
    description: 'Summary of all flagged transactions with SHAP explanations and investigation status.',
    color: '#dc2626',
    bg: '#fef2f2',
    sections: [
      'Executive Summary',
      'Flagged Transactions',
      'SHAP Explanations',
      'False Positive Analysis',
      'Recommendations'
    ],
    estimatedPages: '15-25 pages'
  },
  {
    id: 'circular',
    title: 'Circular Impact Report',
    icon: '📄',
    description: 'Analysis of regulatory circular impacts on existing compliance obligations.',
    color: '#7c3aed',
    bg: '#faf5ff',
    sections: [
      'New Circulars Summary',
      'Impact Assessment',
      'Affected Obligations',
      'Action Required',
      'Timeline'
    ],
    estimatedPages: '10-20 pages'
  },
  {
    id: 'audit',
    title: 'Audit Trail Report',
    icon: '🔒',
    description: 'Complete audit log of all user actions with filtering by date, user and action type.',
    color: '#16a34a',
    bg: '#f0fdf4',
    sections: [
      'Activity Summary',
      'User Actions Log',
      'Failed Attempts',
      'Access Patterns',
      'Security Events'
    ],
    estimatedPages: '40-60 pages'
  },
]

// ── Generating Animation ──────────────────────────────────────
function GeneratingAnimation() {
  return (
    <div style={{
      textAlign: 'center',
      padding: '40px'
    }}>
      <div style={{
        fontSize: '48px',
        marginBottom: '16px',
        animation: 'spin 2s linear infinite'
      }}>
        ⚙️
      </div>
      <h3 style={{
        fontSize: '18px',
        fontWeight: '600',
        color: '#1f2937',
        margin: '0 0 8px 0'
      }}>
        Generating Report...
      </h3>
      <p style={{
        fontSize: '14px',
        color: '#6b7280',
        margin: '0 0 24px 0'
      }}>
        AI is analyzing data and
        creating your report
      </p>

      {/* Progress Steps */}
      {[
        'Collecting compliance data...',
        'Running AI analysis...',
        'Generating charts...',
        'Creating PDF...',
        'Almost done...'
      ].map((step, i) => (
        <div key={i} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 16px',
          marginBottom: '8px',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
          textAlign: 'left'
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: '#1e40af',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            color: 'white',
            flexShrink: 0
          }}>
            ✓
          </div>
          <span style={{
            fontSize: '13px',
            color: '#374151'
          }}>
            {step}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function Reports() {
  const [selectedType, setSelectedType] =
    useState(null)
  const [dateFrom, setDateFrom] = useState(
    '2026-08-01'
  )
  const [dateTo, setDateTo] = useState(
    '2026-09-02'
  )
  const [generating, setGenerating] =
    useState(false)
  const [generated, setGenerated] =
    useState(false)
  const [activeTab, setActiveTab] =
    useState('generate')

  const handleGenerate = () => {
    if (!selectedType) return
    setGenerating(true)
    setGenerated(false)

    // Simulate generation
    setTimeout(() => {
      setGenerating(false)
      setGenerated(true)
    }, 4000)
  }

  const stats = {
    total:     PAST_REPORTS.length,
    thisMonth: 3,
    totalSize: '13.8 MB',
    avgPages:  28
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
        <Navbar title="Reports" />

        <div style={{ padding: '24px' }}>

          {/* Stats Row */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: 'Total Reports',
                value: stats.total,
                icon: '📑',
                color: '#1e40af',
                bg: '#eff6ff' },
              { label: 'This Month',
                value: stats.thisMonth,
                icon: '📅',
                color: '#16a34a',
                bg: '#f0fdf4' },
              { label: 'Total Size',
                value: stats.totalSize,
                icon: '💾',
                color: '#7c3aed',
                bg: '#faf5ff' },
              { label: 'Avg Pages',
                value: stats.avgPages,
                icon: '📄',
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
            backgroundColor: 'white',
            padding: '4px',
            borderRadius: '10px',
            border: '1px solid #e5e7eb',
            marginBottom: '20px',
            width: 'fit-content'
          }}>
            {[
              { key: 'generate',
                label: '➕ Generate Report' },
              { key: 'history',
                label: '📋 Report History' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key)
                  setGenerated(false)
                  setGenerating(false)
                }}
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

          {/* GENERATE TAB */}
          {activeTab === 'generate' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 380px',
              gap: '16px'
            }}>

              {/* Left - Report Types */}
              <div>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: '0 0 16px 0'
                }}>
                  Select Report Type
                </h3>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  {REPORT_TYPES.map(rt => (
                    <div
                      key={rt.id}
                      onClick={() =>
                        setSelectedType(rt)
                      }
                      style={{
                        backgroundColor:
                          selectedType?.id === rt.id
                          ? rt.bg
                          : 'white',
                        borderRadius: '12px',
                        padding: '16px 20px',
                        border: selectedType?.id ===
                          rt.id
                          ? `2px solid ${rt.color}`
                          : '1px solid #e5e7eb',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        gap: '14px',
                        alignItems: 'flex-start'
                      }}>
                        <span style={{
                          fontSize: '28px',
                          flexShrink: 0
                        }}>
                          {rt.icon}
                        </span>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            display: 'flex',
                            justifyContent:
                              'space-between',
                            alignItems: 'center'
                          }}>
                            <h4 style={{
                              fontSize: '14px',
                              fontWeight: '700',
                              color: '#1f2937',
                              margin: '0 0 4px 0'
                            }}>
                              {rt.title}
                            </h4>
                            {selectedType?.id ===
                              rt.id && (
                              <span style={{
                                backgroundColor:
                                  rt.color,
                                color: 'white',
                                padding: '2px 8px',
                                borderRadius: '20px',
                                fontSize: '11px',
                                fontWeight: '700'
                              }}>
                                ✓ Selected
                              </span>
                            )}
                          </div>
                          <p style={{
                            fontSize: '13px',
                            color: '#6b7280',
                            margin: '0 0 8px 0',
                            lineHeight: '1.4'
                          }}>
                            {rt.description}
                          </p>
                          <div style={{
                            display: 'flex',
                            gap: '6px',
                            flexWrap: 'wrap'
                          }}>
                            {rt.sections.map(
                              (s, i) => (
                              <span key={i} style={{
                                backgroundColor:
                                  rt.color + '15',
                                color: rt.color,
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: '500'
                              }}>
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right - Config Panel */}
              <div>
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #e5e7eb',
                  position: 'sticky',
                  top: '80px'
                }}>

                  {/* Generating State */}
                  {generating && (
                    <GeneratingAnimation />
                  )}

                  {/* Generated State */}
                  {generated && !generating && (
                    <div style={{
                      textAlign: 'center',
                      padding: '20px'
                    }}>
                      <div style={{
                        fontSize: '64px',
                        marginBottom: '16px'
                      }}>
                        🎉
                      </div>
                      <h3 style={{
                        fontSize: '18px',
                        fontWeight: '700',
                        color: '#16a34a',
                        margin: '0 0 8px 0'
                      }}>
                        Report Ready!
                      </h3>
                      <p style={{
                        fontSize: '14px',
                        color: '#6b7280',
                        margin: '0 0 20px 0'
                      }}>
                        {selectedType?.title} has
                        been generated successfully!
                      </p>
                      <div style={{
                        backgroundColor: '#f0fdf4',
                        borderRadius: '10px',
                        padding: '14px',
                        marginBottom: '16px',
                        border:
                          '1px solid #bbf7d0'
                      }}>
                        <p style={{
                          fontSize: '13px',
                          color: '#16a34a',
                          margin: '0 0 4px 0',
                          fontWeight: '600'
                        }}>
                          📄 Report Details:
                        </p>
                        <p style={{
                          fontSize: '12px',
                          color: '#374151',
                          margin: '2px 0'
                        }}>
                          Type: {selectedType?.title}
                        </p>
                        <p style={{
                          fontSize: '12px',
                          color: '#374151',
                          margin: '2px 0'
                        }}>
                          Period: {dateFrom} to {dateTo}
                        </p>
                        <p style={{
                          fontSize: '12px',
                          color: '#374151',
                          margin: '2px 0'
                        }}>
                          Pages: ~{selectedType?.estimatedPages}
                        </p>
                      </div>
                      <div style={{
                        display: 'flex',
                        gap: '10px'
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
                        <button
                          onClick={() => {
                            setGenerated(false)
                            setSelectedType(null)
                          }}
                          style={{
                            flex: 1,
                            padding: '12px',
                            backgroundColor:
                              '#f3f4f6',
                            color: '#374151',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          🔄 New Report
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Default Config State */}
                  {!generating && !generated && (
                    <>
                      <h3 style={{
                        fontSize: '15px',
                        fontWeight: '600',
                        color: '#1f2937',
                        margin: '0 0 16px 0'
                      }}>
                        ⚙️ Report Configuration
                      </h3>

                      {/* Selected Report */}
                      {selectedType ? (
                        <div style={{
                          backgroundColor:
                            selectedType.bg,
                          borderRadius: '8px',
                          padding: '12px',
                          marginBottom: '16px',
                          border: `1px solid ${selectedType.color}30`
                        }}>
                          <p style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            color:
                              selectedType.color,
                            margin: 0
                          }}>
                            {selectedType.icon}{' '}
                            {selectedType.title}
                          </p>
                          <p style={{
                            fontSize: '12px',
                            color: '#6b7280',
                            margin: '4px 0 0 0'
                          }}>
                            Est. {selectedType.estimatedPages}
                          </p>
                        </div>
                      ) : (
                        <div style={{
                          backgroundColor: '#f9fafb',
                          borderRadius: '8px',
                          padding: '12px',
                          marginBottom: '16px',
                          textAlign: 'center',
                          border:
                            '1px dashed #d1d5db'
                        }}>
                          <p style={{
                            fontSize: '13px',
                            color: '#9ca3af',
                            margin: 0
                          }}>
                            ← Select a report type
                          </p>
                        </div>
                      )}

                      {/* Date Range */}
                      <div style={{
                        marginBottom: '16px'
                      }}>
                        <label style={{
                          display: 'block',
                          fontSize: '13px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          📅 Date Range
                        </label>
                        <div style={{
                          display: 'flex',
                          gap: '8px',
                          alignItems: 'center'
                        }}>
                          <input
                            type="date"
                            value={dateFrom}
                            onChange={e =>
                              setDateFrom(
                                e.target.value
                              )
                            }
                            style={{
                              flex: 1,
                              padding: '8px',
                              border:
                                '1px solid #d1d5db',
                              borderRadius: '8px',
                              fontSize: '13px',
                              outline: 'none'
                            }}
                          />
                          <span style={{
                            color: '#6b7280',
                            fontSize: '13px'
                          }}>
                            to
                          </span>
                          <input
                            type="date"
                            value={dateTo}
                            onChange={e =>
                              setDateTo(
                                e.target.value
                              )
                            }
                            style={{
                              flex: 1,
                              padding: '8px',
                              border:
                                '1px solid #d1d5db',
                              borderRadius: '8px',
                              fontSize: '13px',
                              outline: 'none'
                            }}
                          />
                        </div>
                      </div>

                      {/* Include Sections */}
                      {selectedType && (
                        <div style={{
                          marginBottom: '16px'
                        }}>
                          <label style={{
                            display: 'block',
                            fontSize: '13px',
                            fontWeight: '600',
                            color: '#374151',
                            marginBottom: '8px'
                          }}>
                            📋 Included Sections
                          </label>
                          {selectedType.sections
                            .map((s, i) => (
                            <div key={i} style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '6px 0',
                              fontSize: '13px',
                              color: '#374151'
                            }}>
                              <span style={{
                                color: '#16a34a',
                                fontSize: '14px'
                              }}>
                                ✓
                              </span>
                              {s}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* AI Summary Toggle */}
                      <div style={{
                        display: 'flex',
                        justifyContent:
                          'space-between',
                        alignItems: 'center',
                        padding: '12px',
                        backgroundColor: '#f9fafb',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        border: '1px solid #e5e7eb'
                      }}>
                        <div>
                          <p style={{
                            fontSize: '13px',
                            fontWeight: '600',
                            color: '#1f2937',
                            margin: 0
                          }}>
                            🤖 AI Executive Summary
                          </p>
                          <p style={{
                            fontSize: '11px',
                            color: '#6b7280',
                            margin: '2px 0 0 0'
                          }}>
                            AI-generated insights
                          </p>
                        </div>
                        <div style={{
                          width: '40px',
                          height: '22px',
                          backgroundColor:
                            '#1e40af',
                          borderRadius: '11px',
                          position: 'relative',
                          cursor: 'pointer'
                        }}>
                          <div style={{
                            position: 'absolute',
                            right: '3px',
                            top: '3px',
                            width: '16px',
                            height: '16px',
                            backgroundColor: 'white',
                            borderRadius: '50%'
                          }} />
                        </div>
                      </div>

                      {/* Generate Button */}
                      <button
                        onClick={handleGenerate}
                        disabled={!selectedType}
                        style={{
                          width: '100%',
                          padding: '14px',
                          backgroundColor:
                            !selectedType
                            ? '#93c5fd'
                            : '#1e40af',
                          color: 'white',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '15px',
                          fontWeight: '700',
                          cursor: !selectedType
                            ? 'not-allowed'
                            : 'pointer'
                        }}
                      >
                        {selectedType
                          ? `🚀 Generate ${selectedType.icon} Report`
                          : 'Select Report Type First'
                        }
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (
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
                  '80px 1fr 160px 120px 80px 80px 120px',
                gap: '16px',
                padding: '12px 20px',
                backgroundColor: '#f9fafb',
                borderBottom: '1px solid #e5e7eb'
              }}>
                {[
                  'ID', 'Report Name',
                  'Generated', 'By',
                  'Pages', 'Size', 'Action'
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
              {PAST_REPORTS.map((report, i) => {
                const typeInfo = REPORT_TYPES.find(
                  rt => report.type
                    .includes(rt.title
                      .split(' ')[0])
                ) || REPORT_TYPES[0]

                return (
                  <div
                    key={report.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        '80px 1fr 160px 120px 80px 80px 120px',
                      gap: '16px',
                      padding: '14px 20px',
                      borderBottom:
                        i < PAST_REPORTS.length - 1
                        ? '1px solid #f3f4f6'
                        : 'none',
                      alignItems: 'center'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget
                        .style.backgroundColor =
                        '#f9fafb'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget
                        .style.backgroundColor =
                        'white'
                    }}
                  >
                    {/* ID */}
                    <span style={{
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#1e40af',
                      fontFamily: 'monospace'
                    }}>
                      {report.id}
                    </span>

                    {/* Name */}
                    <div>
                      <p style={{
                        fontSize: '13px',
                        fontWeight: '600',
                        color: '#1f2937',
                        margin: 0
                      }}>
                        {report.title}
                      </p>
                      <span style={{
                        backgroundColor:
                          '#f3f4f6',
                        color: '#6b7280',
                        padding: '1px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '500'
                      }}>
                        {report.type}
                      </span>
                    </div>

                    {/* Generated */}
                    <div>
                      <p style={{
                        fontSize: '12px',
                        color: '#374151',
                        margin: 0
                      }}>
                        {report.generated
                          .split(' ')[0]}
                      </p>
                      <p style={{
                        fontSize: '11px',
                        color: '#9ca3af',
                        margin: '2px 0 0 0'
                      }}>
                        {report.generated
                          .split(' ')[1]}
                      </p>
                    </div>

                    {/* By */}
                    <span style={{
                      fontSize: '13px',
                      color: '#374151',
                      fontWeight: '500'
                    }}>
                      {report.generated_by}
                    </span>

                    {/* Pages */}
                    <span style={{
                      fontSize: '13px',
                      color: '#374151',
                      fontWeight: '600'
                    }}>
                      {report.pages}
                    </span>

                    {/* Size */}
                    <span style={{
                      fontSize: '13px',
                      color: '#6b7280'
                    }}>
                      {report.size}
                    </span>

                    {/* Actions */}
                    <div style={{
                      display: 'flex',
                      gap: '6px'
                    }}>
                      <button style={{
                        padding: '6px 10px',
                        backgroundColor: '#eff6ff',
                        color: '#1e40af',
                        border: '1px solid #bfdbfe',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}>
                        📥
                      </button>
                      <button style={{
                        padding: '6px 10px',
                        backgroundColor: '#f0fdf4',
                        color: '#16a34a',
                        border: '1px solid #bbf7d0',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}>
                        👁️
                      </button>
                    </div>

                  </div>
                )
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}


