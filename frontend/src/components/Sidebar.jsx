import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV_GROUPS = [
  {
    title: 'OVERVIEW',
    items: [
      { path: '/dashboard', label: 'Command Center', icon: 'grid' },
    ]
  },
  {
    title: 'AI & REGTECH AGENTS',
    items: [
      { path: '/impact',           label: 'SOP Gap Agent',      icon: 'layers', badge: 'AI' },
      { path: '/chat',             label: 'Regulatory RAG',     icon: 'sparkles' },
      { path: '/circulars',        label: 'Circular Library',   icon: 'book' },
      { path: '/contract-scanner', label: 'Contract Scanner',   icon: 'file' },
    ]
  },
  {
    title: 'AML & RISK SURVEILLANCE',
    items: [
      { path: '/anomaly',      label: 'AML Anomaly Monitor', icon: 'activity' },
      { path: '/risk',         label: 'Entity Risk Scoring', icon: 'shield' },
      { path: '/fraud-alerts', label: 'Fraud Alerts',        icon: 'alert' },
    ]
  },
  {
    title: 'GOVERNANCE & OPS',
    items: [
      { path: '/tasks',    label: 'Remediation Tasks',   icon: 'check' },
      { path: '/calendar', label: 'Compliance Calendar', icon: 'calendar' },
      { path: '/audit',    label: 'Audit Trail',         icon: 'lock' },
      { path: '/reports',  label: 'Board Reports',       icon: 'bar' },
      { path: '/admin',    label: 'System & Models',     icon: 'sliders' },
    ]
  }
];

function NavIcon({ name }) {
  const props = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'grid':     return <svg {...props}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
    case 'layers':   return <svg {...props}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>;
    case 'sparkles': return <svg {...props}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
    case 'book':     return <svg {...props}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
    case 'file':     return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
    case 'activity': return <svg {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
    case 'shield':   return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
    case 'alert':    return <svg {...props}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
    case 'check':    return <svg {...props}><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>;
    case 'calendar': return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case 'lock':     return <svg {...props}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
    case 'bar':      return <svg {...props}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
    default:         return <svg {...props}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
  }
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const bellRef = useRef(null);

  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showBell, setShowBell] = useState(false);

  const pal = isDark ? {
    bg: '#0b101d',
    border: '#1e293b',
    title: '#f8fafc',
    text: '#cbd5e1',
    muted: '#64748b',
    subtle: '#1e293b',
    activeBg: 'rgba(99, 102, 241, 0.2)',
    activeText: '#818cf8',
  } : {
    bg: '#ffffff',
    border: '#cbd5e1',
    title: '#0f172a',
    text: '#334155',
    muted: '#64748b',
    subtle: '#f1f5f9',
    activeBg: 'rgba(79, 70, 229, 0.1)',
    activeText: '#4f46e5',
  };

  const fetchNotifications = () => {
    fetch('http://localhost:4000/notifications')
      .then(r => r.json())
      .then(data => {
        setNotifications(data.notifications || []);
        setUnread(data.unread || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setShowBell(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    fetch('http://localhost:4000/notifications/read', { method: 'POST' })
      .then(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnread(0);
      })
      .catch(() => {});
  };

  const W = collapsed ? '72px' : '256px';

  return (
    <aside style={{
      width: W, minHeight: '100vh', backgroundColor: pal.bg, color: pal.text,
      display: 'flex', flexDirection: 'column', transition: 'all 0.22s ease',
      borderRight: `1px solid ${pal.border}`, flexShrink: 0, position: 'relative', zIndex: 50
    }}>
      {/* Brand Header */}
      <div style={{ padding: '18px 16px', borderBottom: `1px solid ${pal.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'linear-gradient(135deg, #4f46e5, #2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '14px', color: '#ffffff' }}>
              R
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px', color: pal.title }}>RegSense AI</div>
              <div style={{ fontSize: '10px', color: pal.muted, fontWeight: 600, letterSpacing: '0.04em' }}>BFSI INTELLIGENCE</div>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(p => !p)}
          style={{ backgroundColor: pal.subtle, border: `1px solid ${pal.border}`, color: pal.text, borderRadius: '6px', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: collapsed ? '0 auto' : '0' }}
        >
          {collapsed ? '»' : '«'}
        </button>
      </div>

      {/* Navigation Groups */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
        {NAV_GROUPS.map((group) => (
          <div key={group.title} style={{ marginBottom: '16px' }}>
            {!collapsed && (
              <div style={{ fontSize: '10px', fontWeight: 700, color: pal.muted, letterSpacing: '0.08em', padding: '0 10px 6px' }}>
                {group.title}
              </div>
            )}
            {group.items.map((item) => {
              const active = location.pathname === item.path;
              return (
                <div
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  title={collapsed ? item.label : ''}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between',
                    padding: '9px 10px', marginBottom: '2px', borderRadius: '8px', cursor: 'pointer',
                    backgroundColor: active ? pal.activeBg : 'transparent',
                    color: active ? pal.activeText : pal.text,
                    fontWeight: active ? 600 : 500, fontSize: '13px', transition: 'all 0.15s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <NavIcon name={item.icon} />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && item.badge && (
                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '6px', backgroundColor: pal.activeBg, color: pal.activeText }}>
                      {item.badge}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Controls */}
      <div style={{ padding: '12px 10px', borderTop: `1px solid ${pal.border}`, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <button
          onClick={toggleTheme}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between',
            width: '100%', padding: '9px 10px', borderRadius: '8px', border: `1px solid ${pal.border}`,
            backgroundColor: pal.subtle, color: pal.title, cursor: 'pointer', fontSize: '12px', fontWeight: 600
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{isDark ? '☀️' : '🌙'}</span>
            {!collapsed && <span>{isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>}
          </span>
        </button>

        {/* Live Redis Alerts Bell */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowBell(p => !p)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between',
              width: '100%', padding: '9px 10px', borderRadius: '8px', border: 'none',
              backgroundColor: showBell ? pal.activeBg : 'transparent', color: pal.text, cursor: 'pointer', fontSize: '12px', fontWeight: 600
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🔔</span>
              {!collapsed && <span>Live Alerts</span>}
            </span>
            {unread > 0 && (
              <span style={{ backgroundColor: '#ef4444', color: '#ffffff', borderRadius: '10px', padding: '1px 7px', fontSize: '11px', fontWeight: 700 }}>
                {unread}
              </span>
            )}
          </button>

          {showBell && (
            <div style={{
              position: 'absolute', bottom: '46px', left: collapsed ? '74px' : '0', width: '320px',
              backgroundColor: pal.bg, color: pal.title, border: `1px solid ${pal.border}`,
              borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', zIndex: 1000, overflow: 'hidden'
            }}>
              <div style={{ padding: '12px 14px', borderBottom: `1px solid ${pal.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '13px' }}>Redis Pub/Sub Alert Feed</span>
                <button onClick={handleMarkAllRead} style={{ fontSize: '11px', color: pal.activeText, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                  Mark all read
                </button>
              </div>
              <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
                {notifications.map(n => (
                  <div key={n.id} style={{ padding: '10px 14px', borderBottom: `1px solid ${pal.border}`, backgroundColor: n.read ? 'transparent' : pal.activeBg }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: n.type === 'alert' ? '#ef4444' : pal.title }}>{n.title}</div>
                    <div style={{ fontSize: '12px', color: pal.text, marginTop: '2px' }}>{n.message}</div>
                    <div style={{ fontSize: '10px', color: pal.muted, marginTop: '3px' }}>{n.time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Logout */}
        {!collapsed && user && (
          <div style={{ padding: '8px 10px', borderRadius: '8px', backgroundColor: pal.subtle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: pal.title, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name || user.email?.split('@')[0]}
              </div>
              <div style={{ fontSize: '10px', color: pal.muted }}>Chief Compliance Officer</div>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}>
              Exit
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
