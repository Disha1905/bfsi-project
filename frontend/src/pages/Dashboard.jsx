import { useAuth } from '../context/AuthContext'
import Navbar from '../components/common/Navbar'
import Sidebar from '../components/common/Sidebar'

export default function Dashboard() {
  const { user } = useAuth()

  const kpis = [
    { title: 'Compliance Score',
      value: '78%', icon: '✅',
      bg: '#f0fdf4', color: '#16a34a' },
    { title: 'Open Obligations',
      value: '12', icon: '📋',
      bg: '#fff7ed', color: '#ea580c' },
    { title: 'New Circulars',
      value: '5', icon: '📄',
      bg: '#eff6ff', color: '#1e40af' },
    { title: 'Risk Level',
      value: 'Medium', icon: '⚠️',
      bg: '#fff7ed', color: '#ea580c' },
  ]

  const deadlines = [
    { title: 'KYC Audit Report',
      date: '2026-09-05',
      days: 3, type: 'SEBI' },
    { title: 'AML Certificate',
      date: '2026-09-08',
      days: 6, type: 'RBI' },
    { title: 'Risk Assessment',
      date: '2026-09-15',
      days: 13, type: 'IRDAI' },
    { title: 'Annual Report',
      date: '2026-09-30',
      days: 28, type: 'SEBI' },
  ]

  const circulars = [
    { reg: 'RBI',
      title: 'Updated KYC Guidelines',
      date: '01 Sep 2026',
      sev: 'High',
      color: '#dc2626' },
    { reg: 'SEBI',
      title: 'New Disclosure Requirements',
      date: '30 Aug 2026',
      sev: 'Medium',
      color: '#ca8a04' },
    { reg: 'IRDAI',
      title: 'Insurance Compliance Update',
      date: '28 Aug 2026',
      sev: 'Low',
      color: '#16a34a' },
  ]

  const tasks = [
    { label: 'KYC Compliance',
      value: 80, color: '#16a34a' },
    { label: 'AML Reporting',
      value: 60, color: '#ca8a04' },
    { label: 'Risk Assessment',
      value: 45, color: '#ea580c' },
    { label: 'Audit Preparation',
      value: 90, color: '#1e40af' },
  ]

  return (
    <div style={{ display: 'flex' }}>

      {/* Sidebar */}
      <Sidebar />

      {/* Main */}
      <div style={{
        marginLeft: '240px',
        flex: 1,
        minHeight: '100vh',
        backgroundColor: '#f9fafb'
      }}>

        <Navbar title="Dashboard" />

        <div style={{ padding: '24px' }}>

          {/* Welcome */}
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#1f2937',
              margin: 0
            }}>
              Welcome back, {user?.name}! 👋
            </h2>
            <p style={{
              color: '#6b7280',
              fontSize: '14px',
              margin: '4px 0 0 0'
            }}>
              Your compliance overview for today
            </p>
          </div>

          {/* KPI Cards */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {kpis.map((k, i) => (
              <div key={i} style={{
                backgroundColor: k.bg,
                borderRadius: '12px',
                padding: '20px',
                flex: 1,
                minWidth: '180px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <p style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      margin: '0 0 8px 0'
                    }}>
                      {k.title}
                    </p>
                    <p style={{
                      fontSize: '26px',
                      fontWeight: 'bold',
                      color: k.color,
                      margin: 0
                    }}>
                      {k.value}
                    </p>
                  </div>
                  <span style={{
                    fontSize: '30px'
                  }}>
                    {k.icon}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Middle Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 2fr',
            gap: '16px',
            marginBottom: '24px'
          }}>

            {/* Risk Score */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#1f2937',
                margin: '0 0 16px 0'
              }}>
                ⚠️ Risk Score
              </h3>
              <div style={{
                textAlign: 'center',
                padding: '10px'
              }}>
                <div style={{
                  width: '130px',
                  height: '130px',
                  borderRadius: '50%',
                  border: '12px solid #ea580c',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto'
                }}>
                  <span style={{
                    fontSize: '30px',
                    fontWeight: 'bold',
                    color: '#ea580c'
                  }}>
                    45
                  </span>
                  <span style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    /100
                  </span>
                </div>
                <p style={{
                  marginTop: '12px',
                  fontWeight: '600',
                  color: '#ea580c'
                }}>
                  Medium Risk
                </p>
              </div>
              <div style={{
                padding: '12px',
                backgroundColor: '#fff7ed',
                borderRadius: '8px',
                marginTop: '8px'
              }}>
                <p style={{
                  fontSize: '12px',
                  color: '#ea580c',
                  margin: '0 0 4px 0',
                  fontWeight: '600'
                }}>
                  Top Risk Factor:
                </p>
                <p style={{
                  fontSize: '13px',
                  color: '#1f2937',
                  margin: 0
                }}>
                  3 overdue deadlines
                </p>
              </div>
            </div>

            {/* Deadlines */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#1f2937',
                margin: '0 0 16px 0'
              }}>
                📅 Upcoming Deadlines
              </h3>
              {deadlines.map((d, i) => {
                const c = d.days <= 3
                  ? '#dc2626'
                  : d.days <= 7
                  ? '#ea580c'
                  : '#ca8a04'
                return (
                  <div key={i} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: '1px solid #f3f4f6'
                  }}>
                    <div>
                      <p style={{
                        fontSize: '14px',
                        fontWeight: '500',
                        color: '#1f2937',
                        margin: 0
                      }}>
                        {d.title}
                      </p>
                      <p style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        margin: '2px 0 0 0'
                      }}>
                        {d.type} • {d.date}
                      </p>
                    </div>
                    <span style={{
                      backgroundColor: c + '20',
                      color: c,
                      padding: '4px 10px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {d.days}d left
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Bottom Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px'
          }}>

            {/* Circulars */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#1f2937',
                margin: '0 0 16px 0'
              }}>
                📄 Latest Circulars
              </h3>
              {circulars.map((c, i) => (
                <div key={i} style={{
                  padding: '12px 0',
                  borderBottom: '1px solid #f3f4f6'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '4px'
                  }}>
                    <span style={{
                      backgroundColor: '#eff6ff',
                      color: '#1e40af',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '600'
                    }}>
                      {c.reg}
                    </span>
                    <span style={{
                      color: c.color,
                      fontSize: '11px',
                      fontWeight: '600'
                    }}>
                      {c.sev}
                    </span>
                  </div>
                  <p style={{
                    fontSize: '13px',
                    color: '#1f2937',
                    margin: '4px 0 2px 0',
                    fontWeight: '500'
                  }}>
                    {c.title}
                  </p>
                  <p style={{
                    fontSize: '11px',
                    color: '#9ca3af',
                    margin: 0
                  }}>
                    {c.date}
                  </p>
                </div>
              ))}
            </div>

            {/* Task Progress */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#1f2937',
                margin: '0 0 16px 0'
              }}>
                ✅ Task Progress
              </h3>
              {tasks.map((t, i) => (
                <div key={i} style={{
                  marginBottom: '16px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px'
                  }}>
                    <span style={{
                      fontSize: '13px',
                      color: '#374151'
                    }}>
                      {t.label}
                    </span>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: t.color
                    }}>
                      {t.value}%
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
                      width: `${t.value}%`,
                      backgroundColor: t.color,
                      borderRadius: '4px'
                    }} />
                  </div>
                </div>
              ))}

              {/* Summary */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-around',
                padding: '12px',
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                marginTop: '8px'
              }}>
                {[
                  { n: '8', l: 'Done',
                    c: '#16a34a' },
                  { n: '4', l: 'In Progress',
                    c: '#ca8a04' },
                  { n: '3', l: 'Overdue',
                    c: '#dc2626' },
                ].map((s, i) => (
                  <div key={i} style={{
                    textAlign: 'center'
                  }}>
                    <p style={{
                      fontSize: '22px',
                      fontWeight: 'bold',
                      color: s.c,
                      margin: 0
                    }}>
                      {s.n}
                    </p>
                    <p style={{
                      fontSize: '11px',
                      color: '#6b7280',
                      margin: '2px 0 0 0'
                    }}>
                      {s.l}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}