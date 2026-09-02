import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const menuItems = [
  { path: '/',         icon: '📊', label: 'Dashboard'    },
  { path: '/chat',     icon: '🤖', label: 'AI Q&A'       },
  { path: '/circulars',icon: '📄', label: 'Circulars'    },
  { path: '/tasks',    icon: '✅', label: 'Tasks'         },
  { path: '/risk',     icon: '⚠️', label: 'Risk'         },
  { path: '/anomaly',  icon: '🔍', label: 'Anomaly'      },
  { path: '/calendar', icon: '📅', label: 'Calendar'     },
  { path: '/reports',  icon: '📑', label: 'Reports'      },
  { path: '/audit',    icon: '🔒', label: 'Audit Trail'  },
    { path: '/admin', icon: '⚙️', label: 'Admin Panel' },
]

export default function Sidebar() {
  const location = useLocation()
  const { user, logout } = useAuth()

  return (
    <div style={{
      width: '240px',
      minHeight: '100vh',
      backgroundColor: '#1e40af',
      display: 'flex',
      flexDirection: 'column',
      padding: '0',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100
    }}>

      {/* Logo */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid #3b5fc0'
      }}>
        <h1 style={{
          color: 'white',
          fontSize: '16px',
          fontWeight: 'bold',
          margin: 0
        }}>
          🏦 BFSI Compliance
        </h1>
        <p style={{
          color: '#93c5fd',
          fontSize: '11px',
          margin: '4px 0 0 0'
        }}>
          Intelligence Platform
        </p>
      </div>

      {/* User Info */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid #3b5fc0'
      }}>
        <p style={{
          color: 'white',
          fontSize: '13px',
          fontWeight: '600',
          margin: 0
        }}>
          👤 {user?.name || 'User'}
        </p>
        <p style={{
          color: '#93c5fd',
          fontSize: '11px',
          margin: '2px 0 0 0',
          textTransform: 'capitalize'
        }}>
          {user?.role || 'viewer'}
        </p>
      </div>

      {/* Menu Items */}
      <nav style={{ flex: 1, padding: '12px 0' }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 20px',
                color: isActive ? 'white' : '#93c5fd',
                backgroundColor: isActive
                  ? 'rgba(255,255,255,0.15)'
                  : 'transparent',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: isActive ? '600' : '400',
                borderLeft: isActive
                  ? '3px solid white'
                  : '3px solid transparent',
                transition: 'all 0.2s'
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid #3b5fc0'
      }}>
        <button
          onClick={logout}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          🚪 Logout
        </button>
      </div>

    </div>
  )
}