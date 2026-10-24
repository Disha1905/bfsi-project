import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { href: '/',          label: 'Dashboard',        icon: '??' },
  { href: '/chat',      label: 'AI Chat Q&A',       icon: '??' },
  { href: '/anomaly',   label: 'Anomaly Monitor',   icon: '??' },
  { href: '/risk',      label: 'Risk Intelligence', icon: '??' },
  { href: '/circulars', label: 'Circular Library',  icon: '??' },
  { href: '/tasks',     label: 'Task Manager',      icon: '?' },
  { href: '/calendar',  label: 'Compliance Calendar', icon: '??' },
  { href: '/audit',     label: 'Audit Trail',       icon: '??' },
  { href: '/reports',   label: 'Reports',           icon: '??' },
  { href: '/impact',    label: 'Impact Analyzer',   icon: '?' },
  { href: '/admin',     label: 'Admin Panel',       icon: '??' },
];

const Sidebar = ({ children }) => {
  const { user, logout } = useAuth();
  const current = window.location.pathname;
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      {/* Sidebar */}
      <div style={{
        width: collapsed ? '64px' : '240px',
        backgroundColor: '#1e293b',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s ease',
        flexShrink: 0,
        position: 'fixed',
        height: '100vh',
        overflowY: 'auto',
        overflowX: 'hidden',
        zIndex: 100
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {!collapsed && <span style={{ fontWeight: 'bold', fontSize: '16px', color: '#60a5fa' }}>BFSI Compliance</span>}
          <button onClick={() => setCollapsed(!collapsed)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px', padding: '4px' }}>
            {collapsed ? '?' : '?'}
          </button>
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, padding: '12px 0' }}>
          {navItems.map(item => (
            <a key={item.href} href={item.href} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 16px',
              textDecoration: 'none',
              color: current === item.href ? 'white' : '#94a3b8',
              backgroundColor: current === item.href ? '#2563eb' : 'transparent',
              borderRadius: '6px',
              margin: '2px 8px',
              fontSize: '14px',
              fontWeight: current === item.href ? '600' : '400',
              transition: 'background 0.15s'
            }}>
              <span style={{ fontSize: '18px', flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
            </a>
          ))}
        </nav>

        {/* User Info + Logout */}
        <div style={{ padding: '16px', borderTop: '1px solid #334155' }}>
          {!collapsed && (
            <div style={{ marginBottom: '8px' }}>
              <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '2px' }}>Logged in as</p>
              <p style={{ fontSize: '13px', color: 'white', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
            </div>
          )}
          <button onClick={() => { logout(); window.location.href = '/login'; }}
            style={{ width: '100%', padding: '8px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
            {collapsed ? '??' : 'Logout'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: collapsed ? '64px' : '240px', flex: 1, transition: 'margin-left 0.2s ease', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
        {children}
      </div>
    </div>
  );
};

export default Sidebar;
