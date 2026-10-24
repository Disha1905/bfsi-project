import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/',          icon: '📊', label: 'Dashboard'          },
  { path: '/chat',      icon: '🤖', label: 'AI Chat Q&A'        },
  { path: '/anomaly',   icon: '🔍', label: 'Anomaly Monitor'    },
  { path: '/risk',      icon: '⚠️',  label: 'Risk Intelligence'  },
  { path: '/circulars', icon: '📄', label: 'Circular Library'   },
  { path: '/tasks',     icon: '✅', label: 'Task Manager'       },
  { path: '/calendar',  icon: '📅', label: 'Compliance Calendar'},
  { path: '/audit',     icon: '🔒', label: 'Audit Trail'        },
  { path: '/reports',   icon: '📑', label: 'Reports'            },
  { path: '/impact',    icon: '🎯', label: 'Impact Analyzer'    },
  { path: '/admin',     icon: '⚙️',  label: 'Admin Panel'       },
];

export default function Sidebar({ children }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const email = localStorage.getItem('userEmail') || 'user@bfsi.com';
  const name  = email.split('@')[0];

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    navigate('/login');
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: collapsed ? '64px' : '240px',
        background: 'linear-gradient(180deg,#0f172a 0%,#1e293b 100%)',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
        overflowX: 'hidden',
      }}>

        {/* Logo */}
        <div style={{
          padding: '20px 16px 12px',
          borderBottom: '1px solid #334155',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          cursor: 'pointer',
        }} onClick={() => setCollapsed(!collapsed)}>
          <span style={{ fontSize: '20px' }}>🏦</span>
          {!collapsed && (
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#38bdf8', marginLeft: '8px', flex: 1 }}>
              BFSI Compliance
            </span>
          )}
          <span style={{ fontSize: '12px', color: '#64748b' }}>{collapsed ? '▶' : '◀'}</span>
        </div>

        {/* User badge */}
        {!collapsed && (
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #334155' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Logged in as</div>
            <div style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 600, marginTop: '2px' }}>
              {name}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>{email}</div>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
          {navItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <div key={item.path}
                onClick={() => navigate(item.path)}
                title={collapsed ? item.label : ''}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: collapsed ? '12px 20px' : '11px 16px',
                  cursor: 'pointer',
                  background: active ? 'rgba(56,189,248,0.15)' : 'transparent',
                  borderLeft: active ? '3px solid #38bdf8' : '3px solid transparent',
                  color: active ? '#38bdf8' : '#cbd5e1',
                  fontSize: '13px',
                  fontWeight: active ? 600 : 400,
                  transition: 'all 0.15s',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontSize: '16px', minWidth: '20px', textAlign: 'center' }}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </div>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: '12px 0', borderTop: '1px solid #334155' }}>
          <div onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: collapsed ? '12px 20px' : '11px 16px',
              cursor: 'pointer', color: '#f87171', fontSize: '13px',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize: '16px', minWidth: '20px', textAlign: 'center' }}>🚪</span>
            {!collapsed && <span>Logout</span>}
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div style={{
        marginLeft: collapsed ? '64px' : '240px',
        flex: 1,
        background: '#f8fafc',
        minHeight: '100vh',
        transition: 'margin-left 0.25s',
      }}>
        {children}
      </div>
    </div>
  );
}
