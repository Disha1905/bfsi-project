import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Sample Audit Data ─────────────────────────────────────────
const AUDIT_LOGS = [
  {
    id: 'LOG001',
    timestamp: '2026-09-02 09:23:14',
    user: 'Disha',
    role: 'compliance_head',
    action: 'LOGIN',
    resource: 'Authentication',
    details: 'Successful login from Chrome browser',
    ip: '192.168.1.101',
    status: 'Success'
  },
  {
    id: 'LOG002',
    timestamp: '2026-09-02 09:25:33',
    user: 'Disha',
    role: 'compliance_head',
    action: 'VIEW',
    resource: 'Dashboard',
    details: 'Accessed compliance dashboard',
    ip: '192.168.1.101',
    status: 'Success'
  },
  {
    id: 'LOG003',
    timestamp: '2026-09-02 09:31:45',
    user: 'Disha',
    role: 'compliance_head',
    action: 'CREATE',
    resource: 'Compliance Task',
    details: 'Created task: KYC Audit Report Submission',
    ip: '192.168.1.101',
    status: 'Success'
  },
  {
    id: 'LOG004',
    timestamp: '2026-09-02 10:12:22',
    user: 'Rahul Sharma',
    role: 'risk_analyst',
    action: 'VIEW',
    resource: 'Anomaly Monitor',
    details: 'Viewed flagged transaction TXN001',
    ip: '192.168.1.105',
    status: 'Success'
  },
  {
    id: 'LOG005',
    timestamp: '2026-09-02 10:15:08',
    user: 'Rahul Sharma',
    role: 'risk_analyst',
    action: 'UPDATE',
    resource: 'Transaction TXN001',
    details: 'Marked transaction as Under Investigation',
    ip: '192.168.1.105',
    status: 'Success'
  },
  {
    id: 'LOG006',
    timestamp: '2026-09-02 10:45:19',
    user: 'Priya Mehta',
    role: 'auditor',
    action: 'EXPORT',
    resource: 'Audit Report',
    details: 'Exported audit trail to CSV',
    ip: '192.168.1.108',
    status: 'Success'
  },
  {
    id: 'LOG007',
    timestamp: '2026-09-02 11:02:34',
    user: 'Admin',
    role: 'super_admin',
    action: 'UPDATE',
    resource: 'User Management',
    details: 'Changed role of user Rahul from viewer to risk_analyst',
    ip: '192.168.1.100',
    status: 'Success'
  },
  {
    id: 'LOG008',
    timestamp: '2026-09-02 11:30:55',
    user: 'Unknown',
    role: 'N/A',
    action: 'LOGIN',
    resource: 'Authentication',
    details: 'Failed login attempt - invalid credentials',
    ip: '203.45.67.89',
    status: 'Failed'
  },
  {
    id: 'LOG009',
    timestamp: '2026-09-02 12:15:42',
    user: 'Disha',
    role: 'compliance_head',
    action: 'QUERY',
    resource: 'AI Q&A',
    details: 'Asked: What are RBI KYC requirements?',
    ip: '192.168.1.101',
    status: 'Success'
  },
  {
    id: 'LOG010',
    timestamp: '2026-09-02 13:22:18',
    user: 'Priya Mehta',
    role: 'auditor',
    action: 'VIEW',
    resource: 'Circular Library',
    details: 'Viewed circular RBI/2026/101',
    ip: '192.168.1.108',
    status: 'Success'
  },
  {
    id: 'LOG011',
    timestamp: '2026-09-02 14:05:33',
    user: 'Rahul Sharma',
    role: 'risk_analyst',
    action: 'VIEW',
    resource: 'Risk Intelligence',
    details: 'Viewed risk score dashboard',
    ip: '192.168.1.105',
    status: 'Success'
  },
  {
    id: 'LOG012',
    timestamp: '2026-09-02 14:45:22',
    user: 'Disha',
    role: 'compliance_head',
    action: 'DELETE',
    resource: 'Compliance Task',
    details: 'Deleted duplicate task ID: TASK-004',
    ip: '192.168.1.101',
    status: 'Success'
  },
  {
    id: 'LOG013',
    timestamp: '2026-09-02 15:10:44',
    user: 'Admin',
    role: 'super_admin',
    action: 'CREATE',
    resource: 'User Account',
    details: 'Created new user account for Amit Kumar',
    ip: '192.168.1.100',
    status: 'Success'
  },
  {
    id: 'LOG014',
    timestamp: '2026-09-02 15:33:19',
    user: 'Disha',
    role: 'compliance_head',
    action: 'GENERATE',
    resource: 'Report',
    details: 'Generated Monthly Compliance Summary Report',
    ip: '192.168.1.101',
    status: 'Success'
  },
  {
    id: 'LOG015',
    timestamp: '2026-09-02 16:00:00',
    user: 'Unknown',
    role: 'N/A',
    action: 'LOGIN',
    resource: 'Authentication',
    details: 'Failed login attempt - account locked',
    ip: '198.51.100.45',
    status: 'Failed'
  },
]

// ── Action Colors ─────────────────────────────────────────────
const getActionStyle = (action) => {
  const styles = {
    LOGIN:    { bg: '#f0fdf4', color: '#16a34a' },
    VIEW:     { bg: '#eff6ff', color: '#1e40af' },
    CREATE:   { bg: '#f0fdf4', color: '#16a34a' },
    UPDATE:   { bg: '#fffbeb', color: '#d97706' },
    DELETE:   { bg: '#fef2f2', color: '#dc2626' },
    EXPORT:   { bg: '#faf5ff', color: '#7c3aed' },
    QUERY:    { bg: '#eff6ff', color: '#1e40af' },
    GENERATE: { bg: '#faf5ff', color: '#7c3aed' },
  }
  return styles[action] || {
    bg: '#f3f4f6', color: '#6b7280'
  }
}

const getRoleColor = (role) => {
  const colors = {
    super_admin:      '#7c3aed',
    compliance_head:  '#1e40af',
    risk_analyst:     '#d97706',
    auditor:          '#16a34a',
    viewer:           '#6b7280',
  }
  return colors[role] || '#6b7280'
}

// ── Action Badge ──────────────────────────────────────────────
function ActionBadge({ action }) {
  const s = getActionStyle(action)
  return (
    <span style={{
      backgroundColor: s.bg,
      color: s.color,
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '700',
      border: `1px solid ${s.color}30`
    }}>
      {action}
    </span>
  )
}

// ── Status Badge ──────────────────────────────────────────────
function StatusBadge({ status }) {
  const isSuccess = status === 'Success'
  return (
    <span style={{
      backgroundColor: isSuccess
        ? '#f0fdf4' : '#fef2f2',
      color: isSuccess ? '#16a34a' : '#dc2626',
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '700'
    }}>
      {isSuccess ? '✅' : '❌'} {status}
    </span>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function AuditTrail() {
  const [search,      setSearch]      = useState('')
  const [actionFilter,setActionFilter]= useState('All')
  const [userFilter,  setUserFilter]  = useState('All')
  const [statusFilter,setStatusFilter]= useState('All')
  const [page,        setPage]        = useState(1)
  const perPage = 10

  const actions = [
    'All', 'LOGIN', 'VIEW', 'CREATE',
    'UPDATE', 'DELETE', 'EXPORT', 'QUERY'
  ]

  const users = [
    'All',
    ...new Set(AUDIT_LOGS.map(l => l.user))
  ]

  // Filter logs
  const filtered = AUDIT_LOGS.filter(log => {
    const matchSearch =
      log.user.toLowerCase()
        .includes(search.toLowerCase()) ||
      log.resource.toLowerCase()
        .includes(search.toLowerCase()) ||
      log.details.toLowerCase()
        .includes(search.toLowerCase())
    const matchAction =
      actionFilter === 'All' ||
      log.action === actionFilter
    const matchUser =
      userFilter === 'All' ||
      log.user === userFilter
    const matchStatus =
      statusFilter === 'All' ||
      log.status === statusFilter
    return matchSearch && matchAction &&
           matchUser && matchStatus
  })

  // Pagination
  const totalPages = Math.ceil(
    filtered.length / perPage
  )
  const paginated = filtered.slice(
    (page - 1) * perPage,
    page * perPage
  )

  // Stats
  const stats = {
    total:   AUDIT_LOGS.length,
    success: AUDIT_LOGS.filter(
      l => l.status === 'Success'
    ).length,
    failed:  AUDIT_LOGS.filter(
      l => l.status === 'Failed'
    ).length,
    users:   new Set(
      AUDIT_LOGS.map(l => l.user)
    ).size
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
        <Navbar title="Audit Trail" />

        <div style={{ padding: '24px' }}>

          {/* Stats Row */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: 'Total Events',
                value: stats.total,
                icon: '📋',
                color: '#1e40af',
                bg: '#eff6ff' },
              { label: 'Successful',
                value: stats.success,
                icon: '✅',
                color: '#16a34a',
                bg: '#f0fdf4' },
              { label: 'Failed',
                value: stats.failed,
                icon: '❌',
                color: '#dc2626',
                bg: '#fef2f2' },
              { label: 'Active Users',
                value: stats.users,
                icon: '👥',
                color: '#7c3aed',
                bg: '#faf5ff' },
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

          {/* Filters */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid #e5e7eb',
            marginBottom: '16px'
          }}>
            {/* Search */}
            <input
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="🔍 Search by user, resource or details..."
              style={{
                width: '100%',
                padding: '10px',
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
              flexWrap: 'wrap',
              alignItems: 'flex-start'
            }}>

              {/* Action Filter */}
              <div>
                <p style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  margin: '0 0 6px 0',
                  fontWeight: '600',
                  textTransform: 'uppercase'
                }}>
                  Action
                </p>
                <div style={{
                  display: 'flex',
                  gap: '4px',
                  flexWrap: 'wrap'
                }}>
                  {actions.map(a => (
                    <button
                      key={a}
                      onClick={() => {
                        setActionFilter(a)
                        setPage(1)
                      }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor:
                          actionFilter === a
                          ? '#1e40af'
                          : '#f3f4f6',
                        color:
                          actionFilter === a
                          ? 'white'
                          : '#374151',
                        fontSize: '11px',
                        fontWeight:
                          actionFilter === a
                          ? '600' : '400',
                        cursor: 'pointer'
                      }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <p style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  margin: '0 0 6px 0',
                  fontWeight: '600',
                  textTransform: 'uppercase'
                }}>
                  Status
                </p>
                <div style={{
                  display: 'flex',
                  gap: '4px'
                }}>
                  {['All', 'Success', 'Failed']
                    .map(s => (
                    <button
                      key={s}
                      onClick={() => {
                        setStatusFilter(s)
                        setPage(1)
                      }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor:
                          statusFilter === s
                          ? '#1e40af'
                          : '#f3f4f6',
                        color:
                          statusFilter === s
                          ? 'white'
                          : '#374151',
                        fontSize: '11px',
                        fontWeight:
                          statusFilter === s
                          ? '600' : '400',
                        cursor: 'pointer'
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* User Filter */}
              <div>
                <p style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  margin: '0 0 6px 0',
                  fontWeight: '600',
                  textTransform: 'uppercase'
                }}>
                  User
                </p>
                <select
                  value={userFilter}
                  onChange={e => {
                    setUserFilter(e.target.value)
                    setPage(1)
                  }}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '12px',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {users.map(u => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Results Info + Export */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px'
          }}>
            <p style={{
              fontSize: '13px',
              color: '#6b7280',
              margin: 0
            }}>
              Showing {paginated.length} of{' '}
              {filtered.length} logs
            </p>
            <button style={{
              padding: '8px 16px',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              📥 Export CSV
            </button>
          </div>

          {/* Audit Log Table */}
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
                '140px 100px 120px 80px 160px 1fr 100px',
              gap: '12px',
              padding: '12px 20px',
              backgroundColor: '#f9fafb',
              borderBottom: '1px solid #e5e7eb'
            }}>
              {[
                'Timestamp', 'User', 'Role',
                'Action', 'Resource',
                'Details', 'Status'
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
            {paginated.length === 0 ? (
              <div style={{
                padding: '40px',
                textAlign: 'center',
                color: '#6b7280',
                fontSize: '14px'
              }}>
                🔍 No logs found matching filters
              </div>
            ) : (
              paginated.map((log, i) => (
                <div
                  key={log.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      '140px 100px 120px 80px 160px 1fr 100px',
                    gap: '12px',
                    padding: '14px 20px',
                    borderBottom:
                      i < paginated.length - 1
                      ? '1px solid #f3f4f6'
                      : 'none',
                    alignItems: 'center',
                    backgroundColor:
                      log.status === 'Failed'
                      ? '#fff5f5'
                      : 'white',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => {
                    if (log.status !== 'Failed')
                      e.currentTarget
                        .style.backgroundColor =
                        '#f9fafb'
                  }}
                  onMouseLeave={e => {
                    if (log.status !== 'Failed')
                      e.currentTarget
                        .style.backgroundColor =
                        'white'
                  }}
                >
                  {/* Timestamp */}
                  <div>
                    <p style={{
                      fontSize: '12px',
                      fontWeight: '500',
                      color: '#374151',
                      margin: 0
                    }}>
                      {log.timestamp.split(' ')[0]}
                    </p>
                    <p style={{
                      fontSize: '11px',
                      color: '#9ca3af',
                      margin: '2px 0 0 0'
                    }}>
                      {log.timestamp.split(' ')[1]}
                    </p>
                  </div>

                  {/* User */}
                  <span style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#1f2937'
                  }}>
                    {log.user}
                  </span>

                  {/* Role */}
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '500',
                    color: getRoleColor(log.role),
                    backgroundColor:
                      getRoleColor(log.role) + '15',
                    padding: '2px 8px',
                    borderRadius: '20px',
                    textTransform: 'capitalize',
                    display: 'inline-block'
                  }}>
                    {log.role.replace('_', ' ')}
                  </span>

                  {/* Action */}
                  <ActionBadge action={log.action} />

                  {/* Resource */}
                  <span style={{
                    fontSize: '12px',
                    color: '#374151',
                    fontWeight: '500'
                  }}>
                    {log.resource}
                  </span>

                  {/* Details */}
                  <div>
                    <p style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      margin: '0 0 2px 0',
                      lineHeight: '1.4'
                    }}>
                      {log.details}
                    </p>
                    <p style={{
                      fontSize: '11px',
                      color: '#9ca3af',
                      margin: 0,
                      fontFamily: 'monospace'
                    }}>
                      IP: {log.ip}
                    </p>
                  </div>

                  {/* Status */}
                  <StatusBadge status={log.status} />

                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              marginTop: '16px'
            }}>
              <button
                onClick={() =>
                  setPage(p => Math.max(1, p - 1))
                }
                disabled={page === 1}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'white',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  cursor: page === 1
                    ? 'not-allowed'
                    : 'pointer',
                  fontSize: '13px',
                  color: page === 1
                    ? '#9ca3af'
                    : '#374151'
                }}
              >
                ← Prev
              </button>

              {Array.from(
                { length: totalPages },
                (_, i) => i + 1
              ).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor:
                      page === p
                      ? '#1e40af'
                      : 'white',
                    color:
                      page === p
                      ? 'white'
                      : '#374151',
                    fontSize: '13px',
                    fontWeight:
                      page === p ? '700' : '400',
                    cursor: 'pointer',
                    border: page === p
                      ? 'none'
                      : '1px solid #d1d5db'
                  }}
                >
                  {p}
                </button>
              ))}

              <button
                onClick={() =>
                  setPage(p =>
                    Math.min(totalPages, p + 1)
                  )
                }
                disabled={page === totalPages}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'white',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  cursor: page === totalPages
                    ? 'not-allowed'
                    : 'pointer',
                  fontSize: '13px',
                  color: page === totalPages
                    ? '#9ca3af'
                    : '#374151'
                }}
              >
                Next →
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}