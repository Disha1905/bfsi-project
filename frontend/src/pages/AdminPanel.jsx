import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Sample Data ───────────────────────────────────────────────
const USERS = [
  {
    id: 'USR001',
    name: 'Disha',
    email: 'disha2@test.com',
    role: 'compliance_head',
    status: 'Active',
    last_login: '2026-09-02 09:23',
    created: '2026-08-01'
  },
  {
    id: 'USR002',
    name: 'Rahul Sharma',
    email: 'rahul@bfsi.com',
    role: 'risk_analyst',
    status: 'Active',
    last_login: '2026-09-02 10:12',
    created: '2026-08-05'
  },
  {
    id: 'USR003',
    name: 'Priya Mehta',
    email: 'priya@bfsi.com',
    role: 'auditor',
    status: 'Active',
    last_login: '2026-09-02 10:45',
    created: '2026-08-10'
  },
  {
    id: 'USR004',
    name: 'Amit Kumar',
    email: 'amit@bfsi.com',
    role: 'viewer',
    status: 'Active',
    last_login: '2026-09-01 15:30',
    created: '2026-08-15'
  },
  {
    id: 'USR005',
    name: 'Admin',
    email: 'admin@bfsi.com',
    role: 'super_admin',
    status: 'Active',
    last_login: '2026-09-02 11:02',
    created: '2026-07-01'
  },
  {
    id: 'USR006',
    name: 'Sneha Joshi',
    email: 'sneha@bfsi.com',
    role: 'viewer',
    status: 'Inactive',
    last_login: '2026-08-20 14:00',
    created: '2026-08-12'
  },
]

const MODEL_METRICS = [
  {
    name: 'RAG Q&A System',
    icon: '🤖',
    accuracy: 87,
    positive: 142,
    negative: 21,
    total: 163,
    status: 'Healthy',
    color: '#1e40af'
  },
  {
    name: 'Clause Classifier',
    icon: '🏷️',
    accuracy: 91,
    positive: 0,
    negative: 0,
    total: 2847,
    status: 'Healthy',
    color: '#16a34a'
  },
  {
    name: 'Anomaly Detector',
    icon: '🔍',
    accuracy: 94,
    positive: 0,
    negative: 0,
    total: 1205,
    status: 'Healthy',
    color: '#d97706'
  },
  {
    name: 'Risk Scorer',
    icon: '⚠️',
    accuracy: 89,
    positive: 0,
    negative: 0,
    total: 456,
    status: 'Healthy',
    color: '#7c3aed'
  },
]

const SYSTEM_HEALTH = [
  {
    service: 'FastAPI Backend',
    icon: '🐍',
    status: 'Running',
    uptime: '99.9%',
    response: '45ms',
    port: 8000
  },
  {
    service: 'React Frontend',
    icon: '⚛️',
    status: 'Running',
    uptime: '100%',
    response: '12ms',
    port: 3000
  },
  {
    service: 'Node.js Service',
    icon: '📧',
    status: 'Running',
    uptime: '99.8%',
    response: '23ms',
    port: 4000
  },
  {
    service: 'PostgreSQL',
    icon: '🐘',
    status: 'Running',
    uptime: '100%',
    response: '8ms',
    port: 5432
  },
  {
    service: 'MongoDB',
    icon: '🍃',
    status: 'Running',
    uptime: '100%',
    response: '11ms',
    port: 27017
  },
  {
    service: 'Redis Cache',
    icon: '⚡',
    status: 'Running',
    uptime: '100%',
    response: '2ms',
    port: 6379
  },
  {
    service: 'Ollama (LLaMA 3)',
    icon: '🦙',
    status: 'Running',
    uptime: '98.5%',
    response: '1.2s',
    port: 11434
  },
]

// ── Role Colors ───────────────────────────────────────────────
const getRoleStyle = (role) => {
  const styles = {
    super_admin:     { bg: '#faf5ff', color: '#7c3aed' },
    compliance_head: { bg: '#eff6ff', color: '#1e40af' },
    risk_analyst:    { bg: '#fffbeb', color: '#d97706' },
    auditor:         { bg: '#f0fdf4', color: '#16a34a' },
    viewer:          { bg: '#f3f4f6', color: '#6b7280' },
  }
  return styles[role] || styles.viewer
}

// ── Role Badge ────────────────────────────────────────────────
function RoleBadge({ role }) {
  const s = getRoleStyle(role)
  return (
    <span style={{
      backgroundColor: s.bg,
      color: s.color,
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '700',
      textTransform: 'capitalize'
    }}>
      {role.replace('_', ' ')}
    </span>
  )
}

// ── Invite User Modal ─────────────────────────────────────────
function InviteModal({ onClose, onInvite }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'viewer'
  })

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
        maxWidth: '440px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#1f2937',
            margin: 0
          }}>
            👤 Invite New User
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '22px',
              cursor: 'pointer',
              color: '#6b7280'
            }}
          >
            ✕
          </button>
        </div>

        {/* Name */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Full Name
          </label>
          <input
            value={form.name}
            onChange={e => setForm({
              ...form, name: e.target.value
            })}
            placeholder="Enter full name"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Email */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Email Address
          </label>
          <input
            type="email"
            value={form.email}
            onChange={e => setForm({
              ...form, email: e.target.value
            })}
            placeholder="user@company.com"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Role */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Assign Role
          </label>
          <select
            value={form.role}
            onChange={e => setForm({
              ...form, role: e.target.value
            })}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none'
            }}
          >
            <option value="viewer">
              Viewer - Read only
            </option>
            <option value="auditor">
              Auditor - View + Export
            </option>
            <option value="risk_analyst">
              Risk Analyst - Risk + Anomaly
            </option>
            <option value="compliance_head">
              Compliance Head - All Features
            </option>
            <option value="super_admin">
              Super Admin - Full Access
            </option>
          </select>
        </div>

        {/* Buttons */}
        <div style={{
          display: 'flex',
          gap: '10px'
        }}>
          <button
            onClick={() => {
              onInvite(form)
              onClose()
            }}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: '#1e40af',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            📧 Send Invite
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: '#f3f4f6',
              color: '#374151',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function AdminPanel() {
  const [activeTab, setActiveTab] =
    useState('users')
  const [users, setUsers]         = useState(USERS)
  const [showInvite, setShowInvite] =
    useState(false)
  const [search, setSearch]       = useState('')

  const tabs = [
    { key: 'users',   label: '👥 User Management' },
    { key: 'models',  label: '🤖 Model Metrics'   },
    { key: 'system',  label: '🖥️ System Health'   },
    { key: 'ingestion',label: '📄 Data Ingestion'  },
  ]

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase()
      .includes(search.toLowerCase()) ||
    u.email.toLowerCase()
      .includes(search.toLowerCase())
  )

  const handleRoleChange = (userId, newRole) => {
    setUsers(prev => prev.map(u =>
      u.id === userId
        ? { ...u, role: newRole }
        : u
    ))
  }

  const handleStatusToggle = (userId) => {
    setUsers(prev => prev.map(u =>
      u.id === userId
        ? {
          ...u,
          status: u.status === 'Active'
            ? 'Inactive'
            : 'Active'
        }
        : u
    ))
  }

  const handleInvite = (userData) => {
    const newUser = {
      id: `USR00${users.length + 1}`,
      ...userData,
      status: 'Invited',
      last_login: 'Never',
      created: new Date()
        .toISOString().split('T')[0]
    }
    setUsers(prev => [...prev, newUser])
  }

  // Stats
  const stats = {
    total:    users.length,
    active:   users.filter(
      u => u.status === 'Active'
    ).length,
    inactive: users.filter(
      u => u.status === 'Inactive'
    ).length,
    admins:   users.filter(
      u => u.role === 'super_admin'
    ).length,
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
        <Navbar title="Admin Panel" />

        <div style={{ padding: '24px' }}>

          {/* Admin Warning Banner */}
          <div style={{
            backgroundColor: '#faf5ff',
            border: '1px solid #e9d5ff',
            borderRadius: '10px',
            padding: '12px 16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '20px' }}>
              🔐
            </span>
            <p style={{
              fontSize: '13px',
              color: '#7c3aed',
              margin: 0,
              fontWeight: '500'
            }}>
              Super Admin Panel — All actions
              are logged in the audit trail.
              Handle with care!
            </p>
          </div>

          {/* Stats Row */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: 'Total Users',
                value: stats.total,
                icon: '👥',
                color: '#1e40af',
                bg: '#eff6ff' },
              { label: 'Active Users',
                value: stats.active,
                icon: '✅',
                color: '#16a34a',
                bg: '#f0fdf4' },
              { label: 'Inactive',
                value: stats.inactive,
                icon: '⏸️',
                color: '#6b7280',
                bg: '#f3f4f6' },
              { label: 'Admins',
                value: stats.admins,
                icon: '👑',
                color: '#7c3aed',
                bg: '#faf5ff' },
            ].map((s, i) => (
              <div key={i} style={{
                flex: 1,
                minWidth: '130px',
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

          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '4px',
            backgroundColor: 'white',
            padding: '4px',
            borderRadius: '10px',
            border: '1px solid #e5e7eb',
            marginBottom: '20px',
            flexWrap: 'wrap'
          }}>
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() =>
                  setActiveTab(tab.key)
                }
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

          {/* USER MANAGEMENT TAB */}
          {activeTab === 'users' && (
            <div>
              {/* Search + Invite */}
              <div style={{
                display: 'flex',
                gap: '12px',
                marginBottom: '16px',
                alignItems: 'center'
              }}>
                <input
                  type="text"
                  value={search}
                  onChange={e =>
                    setSearch(e.target.value)
                  }
                  placeholder="🔍 Search users..."
                  style={{
                    flex: 1,
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={() =>
                    setShowInvite(true)
                  }
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#1e40af',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  ➕ Invite User
                </button>
              </div>

              {/* Users Table */}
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
                    '60px 1fr 180px 160px 120px 100px 120px',
                  gap: '12px',
                  padding: '12px 20px',
                  backgroundColor: '#f9fafb',
                  borderBottom:
                    '1px solid #e5e7eb'
                }}>
                  {[
                    'ID', 'User', 'Email',
                    'Role', 'Last Login',
                    'Status', 'Actions'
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
                {filteredUsers.map((user, i) => (
                  <div
                    key={user.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        '60px 1fr 180px 160px 120px 100px 120px',
                      gap: '12px',
                      padding: '14px 20px',
                      borderBottom:
                        i < filteredUsers.length - 1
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
                      fontSize: '11px',
                      color: '#9ca3af',
                      fontFamily: 'monospace'
                    }}>
                      {user.id}
                    </span>

                    {/* User */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        backgroundColor:
                          getRoleStyle(user.role).bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        fontWeight: '700',
                        color: getRoleStyle(
                          user.role
                        ).color,
                        flexShrink: 0
                      }}>
                        {user.name[0]}
                      </div>
                      <div>
                        <p style={{
                          fontSize: '13px',
                          fontWeight: '600',
                          color: '#1f2937',
                          margin: 0
                        }}>
                          {user.name}
                        </p>
                        <p style={{
                          fontSize: '11px',
                          color: '#9ca3af',
                          margin: '2px 0 0 0'
                        }}>
                          Since {user.created}
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <span style={{
                      fontSize: '12px',
                      color: '#6b7280'
                    }}>
                      {user.email}
                    </span>

                    {/* Role - Editable */}
                    <select
                      value={user.role}
                      onChange={e =>
                        handleRoleChange(
                          user.id,
                          e.target.value
                        )
                      }
                      style={{
                        padding: '4px 8px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '11px',
                        outline: 'none',
                        cursor: 'pointer',
                        backgroundColor:
                          getRoleStyle(user.role).bg,
                        color: getRoleStyle(
                          user.role
                        ).color,
                        fontWeight: '600'
                      }}
                    >
                      <option value="viewer">
                        viewer
                      </option>
                      <option value="auditor">
                        auditor
                      </option>
                      <option value="risk_analyst">
                        risk_analyst
                      </option>
                      <option value="compliance_head">
                        compliance_head
                      </option>
                      <option value="super_admin">
                        super_admin
                      </option>
                    </select>

                    {/* Last Login */}
                    <span style={{
                      fontSize: '11px',
                      color: '#6b7280'
                    }}>
                      {user.last_login}
                    </span>

                    {/* Status */}
                    <span style={{
                      backgroundColor:
                        user.status === 'Active'
                        ? '#f0fdf4'
                        : user.status === 'Invited'
                        ? '#eff6ff'
                        : '#f3f4f6',
                      color:
                        user.status === 'Active'
                        ? '#16a34a'
                        : user.status === 'Invited'
                        ? '#1e40af'
                        : '#6b7280',
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: '700',
                      display: 'inline-block'
                    }}>
                      {user.status}
                    </span>

                    {/* Actions */}
                    <div style={{
                      display: 'flex',
                      gap: '4px'
                    }}>
                      <button
                        onClick={() =>
                          handleStatusToggle(
                            user.id
                          )
                        }
                        style={{
                          padding: '5px 8px',
                          backgroundColor:
                            user.status === 'Active'
                            ? '#fef2f2'
                            : '#f0fdf4',
                          color:
                            user.status === 'Active'
                            ? '#dc2626'
                            : '#16a34a',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        {user.status === 'Active'
                          ? '⏸️'
                          : '▶️'
                        }
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODEL METRICS TAB */}
          {activeTab === 'models' && (
            <div>
              <div style={{
                backgroundColor: '#eff6ff',
                borderRadius: '10px',
                padding: '14px 16px',
                marginBottom: '16px',
                border: '1px solid #bfdbfe'
              }}>
                <p style={{
                  fontSize: '13px',
                  color: '#1e40af',
                  margin: 0,
                  fontWeight: '500'
                }}>
                  🤖 All AI models are performing
                  well. Metrics updated in real-time.
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px'
              }}>
                {MODEL_METRICS.map((model, i) => (
                  <div key={i} style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    border: '1px solid #e5e7eb'
                  }}>
                    {/* Header */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '16px'
                    }}>
                      <div style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center'
                      }}>
                        <span style={{
                          fontSize: '28px'
                        }}>
                          {model.icon}
                        </span>
                        <div>
                          <h4 style={{
                            fontSize: '14px',
                            fontWeight: '700',
                            color: '#1f2937',
                            margin: 0
                          }}>
                            {model.name}
                          </h4>
                          <p style={{
                            fontSize: '12px',
                            color: '#6b7280',
                            margin: '2px 0 0 0'
                          }}>
                            {model.total.toLocaleString()} predictions
                          </p>
                        </div>
                      </div>
                      <span style={{
                        backgroundColor: '#f0fdf4',
                        color: '#16a34a',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: '700'
                      }}>
                        ✅ {model.status}
                      </span>
                    </div>

                    {/* Accuracy */}
                    <div style={{
                      marginBottom: '14px'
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
                          Accuracy
                        </span>
                        <span style={{
                          fontSize: '16px',
                          fontWeight: '800',
                          color: model.color
                        }}>
                          {model.accuracy}%
                        </span>
                      </div>
                      <div style={{
                        height: '10px',
                        backgroundColor: '#f3f4f6',
                        borderRadius: '5px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${model.accuracy}%`,
                          backgroundColor:
                            model.color,
                          borderRadius: '5px'
                        }} />
                      </div>
                    </div>

                    {/* Feedback (for RAG) */}
                    {model.total > 0 &&
                     model.positive > 0 && (
                      <div style={{
                        display: 'flex',
                        gap: '10px'
                      }}>
                        <div style={{
                          flex: 1,
                          backgroundColor:
                            '#f0fdf4',
                          borderRadius: '8px',
                          padding: '10px',
                          textAlign: 'center'
                        }}>
                          <p style={{
                            fontSize: '18px',
                            fontWeight: 'bold',
                            color: '#16a34a',
                            margin: 0
                          }}>
                            👍 {model.positive}
                          </p>
                          <p style={{
                            fontSize: '11px',
                            color: '#6b7280',
                            margin: '2px 0 0 0'
                          }}>
                            Positive
                          </p>
                        </div>
                        <div style={{
                          flex: 1,
                          backgroundColor:
                            '#fef2f2',
                          borderRadius: '8px',
                          padding: '10px',
                          textAlign: 'center'
                        }}>
                          <p style={{
                            fontSize: '18px',
                            fontWeight: 'bold',
                            color: '#dc2626',
                            margin: 0
                          }}>
                            👎 {model.negative}
                          </p>
                          <p style={{
                            fontSize: '11px',
                            color: '#6b7280',
                            margin: '2px 0 0 0'
                          }}>
                            Negative
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SYSTEM HEALTH TAB */}
          {activeTab === 'system' && (
            <div>
              <div style={{
                display: 'flex',
                gap: '16px',
                marginBottom: '16px',
                flexWrap: 'wrap'
              }}>
                {[
                  { label: 'All Services',
                    value: '7/7 Running',
                    icon: '🟢',
                    color: '#16a34a',
                    bg: '#f0fdf4' },
                  { label: 'Avg Response',
                    value: '~200ms',
                    icon: '⚡',
                    color: '#1e40af',
                    bg: '#eff6ff' },
                  { label: 'Avg Uptime',
                    value: '99.7%',
                    icon: '📈',
                    color: '#7c3aed',
                    bg: '#faf5ff' },
                  { label: 'Redis Memory',
                    value: '124 MB',
                    icon: '💾',
                    color: '#d97706',
                    bg: '#fffbeb' },
                ].map((s, i) => (
                  <div key={i} style={{
                    flex: 1,
                    minWidth: '140px',
                    backgroundColor: s.bg,
                    borderRadius: '12px',
                    padding: '14px 16px',
                    border: '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <span style={{
                      fontSize: '24px'
                    }}>
                      {s.icon}
                    </span>
                    <div>
                      <p style={{
                        fontSize: '16px',
                        fontWeight: 'bold',
                        color: s.color,
                        margin: 0
                      }}>
                        {s.value}
                      </p>
                      <p style={{
                        fontSize: '11px',
                        color: '#6b7280',
                        margin: 0
                      }}>
                        {s.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                overflow: 'hidden'
              }}>

                {/* Header */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns:
                    '40px 200px 1fr 100px 100px 80px',
                  gap: '16px',
                  padding: '12px 20px',
                  backgroundColor: '#f9fafb',
                  borderBottom:
                    '1px solid #e5e7eb'
                }}>
                  {[
                    '', 'Service', 'Status',
                    'Response', 'Uptime', 'Port'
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

                {/* Rows */}
                {SYSTEM_HEALTH.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        '40px 200px 1fr 100px 100px 80px',
                      gap: '16px',
                      padding: '14px 20px',
                      borderBottom:
                        i < SYSTEM_HEALTH.length - 1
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
                    {/* Icon */}
                    <span style={{
                      fontSize: '20px'
                    }}>
                      {s.icon}
                    </span>

                    {/* Service */}
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#1f2937'
                    }}>
                      {s.service}
                    </span>

                    {/* Status */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor:
                          '#16a34a'
                      }} />
                      <span style={{
                        fontSize: '13px',
                        color: '#16a34a',
                        fontWeight: '500'
                      }}>
                        {s.status}
                      </span>
                    </div>

                    {/* Response */}
                    <span style={{
                      fontSize: '13px',
                      color: '#374151',
                      fontWeight: '600'
                    }}>
                      {s.response}
                    </span>

                    {/* Uptime */}
                    <span style={{
                      fontSize: '13px',
                      color: '#16a34a',
                      fontWeight: '600'
                    }}>
                      {s.uptime}
                    </span>

                    {/* Port */}
                    <span style={{
                      backgroundColor: '#f3f4f6',
                      color: '#374151',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      fontFamily: 'monospace'
                    }}>
                      :{s.port}
                    </span>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DATA INGESTION TAB */}
          {activeTab === 'ingestion' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px'
            }}>

              {/* Circular Ingestion */}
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
                  📄 Circular Ingestion
                </h3>

                {[
                  { reg: 'RBI', status: 'Last fetched 2 hours ago', count: 145, color: '#1e40af' },
                  { reg: 'SEBI', status: 'Last fetched 2 hours ago', count: 203, color: '#7c3aed' },
                  { reg: 'IRDAI', status: 'Last fetched 6 hours ago', count: 89, color: '#d97706' },
                  { reg: 'AMFI', status: 'Last fetched 6 hours ago', count: 67, color: '#16a34a' },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '8px',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <span style={{
                        backgroundColor:
                          item.color + '20',
                        color: item.color,
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '700',
                        minWidth: '48px',
                        textAlign: 'center'
                      }}>
                        {item.reg}
                      </span>
                      <div>
                        <p style={{
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#1f2937',
                          margin: 0
                        }}>
                          {item.count} circulars
                        </p>
                        <p style={{
                          fontSize: '11px',
                          color: '#9ca3af',
                          margin: '2px 0 0 0'
                        }}>
                          {item.status}
                        </p>
                      </div>
                    </div>
                    <button style={{
                      padding: '6px 12px',
                      backgroundColor: '#eff6ff',
                      color: '#1e40af',
                      border: '1px solid #bfdbfe',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}>
                      🔄 Fetch
                    </button>
                  </div>
                ))}

                <button style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#1e40af',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginTop: '8px'
                }}>
                  🔄 Fetch All Regulators
                </button>
              </div>

              {/* FAISS Index Status */}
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
                  🔍 FAISS Vector Index
                </h3>

                {[
                  { label: 'Total Vectors',
                    value: '24,850',
                    icon: '📊' },
                  { label: 'Index Size',
                    value: '245 MB',
                    icon: '💾' },
                  { label: 'Last Updated',
                    value: '2 hrs ago',
                    icon: '🕐' },
                  { label: 'Embedding Model',
                    value: 'all-MiniLM-L6-v2',
                    icon: '🤖' },
                  { label: 'Index Status',
                    value: 'Healthy ✅',
                    icon: '🟢' },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom:
                      i < 4
                      ? '1px solid #f3f4f6'
                      : 'none'
                  }}>
                    <span style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      {item.icon} {item.label}
                    </span>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#1f2937'
                    }}>
                      {item.value}
                    </span>
                  </div>
                ))}

                <button style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#f0fdf4',
                  color: '#16a34a',
                  border: '1px solid #bbf7d0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginTop: '16px'
                }}>
                  🔄 Rebuild Index
                </button>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* Invite Modal */}
      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onInvite={handleInvite}
        />
      )}
    </div>
  )
}