import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { path: '/',          icon: 'Dashboard',          emoji: 'Dashboard' },
  { path: '/chat',      icon: 'AI Chat Q&A',        emoji: 'AI Chat Q&A' },
  { path: '/anomaly',   icon: 'Anomaly Monitor',     emoji: 'Anomaly Monitor' },
  { path: '/risk',      icon: 'Risk Intelligence',   emoji: 'Risk Intelligence' },
  { path: '/circulars', icon: 'Circular Library',    emoji: 'Circular Library' },
  { path: '/tasks',     icon: 'Task Manager',        emoji: 'Task Manager' },
  { path: '/calendar',  icon: 'Compliance Calendar', emoji: 'Compliance Calendar' },
  { path: '/audit',     icon: 'Audit Trail',         emoji: 'Audit Trail' },
  { path: '/reports',   icon: 'Reports',             emoji: 'Reports' },
  { path: '/impact',    icon: 'Impact Analyzer',     emoji: 'Impact Analyzer' },
  { path: '/admin',     icon: 'Admin Panel',         emoji: 'Admin Panel' },
];

const EMOJI = {
  'Dashboard':          '📊',
  'AI Chat Q&A':        '🤖',
  'Anomaly Monitor':    '🔍',
  'Risk Intelligence':  '⚠️',
  'Circular Library':   '📄',
  'Task Manager':       '✅',
  'Compliance Calendar':'📅',
  'Audit Trail':        '🔒',
  'Reports':            '📑',
  'Impact Analyzer':    '🎯',
  'Admin Panel':        '⚙️',
};

const typeColor = {
  alert:   '#ef4444',
  warning: '#f59e0b',
  info:    '#3b82f6',
  success: '#10b981',
};

export default function Sidebar({ children }) {
  const { user, logout }     = useAuth();
  const navigate             = useNavigate();
  const location             = useLocation();
  const [collapsed, setCollapsed]         = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread]               = useState(0);
  const [showBell, setShowBell]           = useState(false);
  const bellRef                           = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res  = await fetch('http://localhost:4000/notifications');
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnread(data.unread || 0);
    } catch (e) {
      // Node.js not reachable - use defaults
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('http://localhost:4000/notifications/read', { method: 'POST' });
      setUnread(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) {}
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowBell(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const sidebar = {
    width: collapsed ? '64px' : '240px',
    minHeight: '100vh',
    background: '#1e293b',
    display: 'flex',
    flexDirection: 'column',
    transition: 'width 0.25s ease',
    flexShrink: 0,
    position: 'relative',
    zIndex: 100,
  };

  const userEmail = user?.email || localStorage.getItem('userEmail') || '';
  const userName  = userEmail.split('@')[0] || 'User';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>

      <div style={sidebar}>

        <div style={{ padding: collapsed ? '20px 0' : '20px 16px', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between' }}>
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '22px' }}>🏦</span>
              <span style={{ color: '#fff', fontWeight: '700', fontSize: '15px', lineHeight: '1.2' }}>BFSI Compliance</span>
            </div>
          )}
          {collapsed && <span style={{ fontSize: '22px' }}>🏦</span>}
          <button onClick={() => setCollapsed(!collapsed)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '16px', padding: '4px', flexShrink: 0 }}>
            {collapsed ? '▶' : '◀'}
          </button>
        </div>

        {!collapsed && (
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #334155' }}>
            <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Logged in as</div>
            <div style={{ color: '#fff', fontWeight: '600', fontSize: '13px' }}>{userName}</div>
            <div style={{ color: '#64748b', fontSize: '11px', marginTop: '2px' }}>{userEmail}</div>
          </div>
        )}

        <nav style={{ flex: 1, padding: collapsed ? '12px 0' : '12px 8px', overflowY: 'auto' }}>
          {NAV.map(item => {
            const active = location.pathname === item.path;
            return (
              <button key={item.path} onClick={() => navigate(item.path)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: collapsed ? '11px 0' : '11px 12px', justifyContent: collapsed ? 'center' : 'flex-start', background: active ? '#3b82f620' : 'none', border: 'none', borderRadius: '8px', cursor: 'pointer', color: active ? '#60a5fa' : '#94a3b8', fontWeight: active ? '700' : '500', fontSize: '13px', marginBottom: '2px', transition: 'all 0.15s', borderLeft: active ? '3px solid #3b82f6' : '3px solid transparent' }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#ffffff10'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'none'; }}>
                <span style={{ fontSize: '16px', flexShrink: 0 }}>{EMOJI[item.icon]}</span>
                {!collapsed && <span>{item.icon}</span>}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: collapsed ? '12px 0' : '12px 8px', borderTop: '1px solid #334155' }}>
          <div ref={bellRef} style={{ position: 'relative', marginBottom: '6px' }}>
            <button onClick={() => { setShowBell(!showBell); if (!showBell) markAllRead(); }}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: collapsed ? '11px 0' : '11px 12px', justifyContent: collapsed ? 'center' : 'flex-start', background: showBell ? '#f59e0b20' : 'none', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#94a3b8', fontSize: '13px', fontWeight: '500', position: 'relative' }}>
              <span style={{ fontSize: '16px', position: 'relative', flexShrink: 0 }}>
                🔔
                {unread > 0 && (
                  <span style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#ef4444', color: '#fff', borderRadius: '50%', width: '16px', height: '16px', fontSize: '10px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                    {unread}
                  </span>
                )}
              </span>
              {!collapsed && <span>Notifications {unread > 0 ? '(' + unread + ')' : ''}</span>}
            </button>

            {showBell && (
              <div style={{ position: 'absolute', bottom: '48px', left: collapsed ? '64px' : '0', width: '320px', background: '#fff', borderRadius: '14px', boxShadow: '0 8px 32px rgba(0,0,0,0.18)', zIndex: 999, overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#1e293b' }}>Notifications</span>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>{unread} unread</span>
                </div>
                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                  {notifications.length === 0 && (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>No notifications</div>
                  )}
                  {notifications.map(n => (
                    <div key={n.id} style={{ padding: '12px 16px', borderBottom: '1px solid #f8fafc', background: n.read ? '#fff' : '#f8fafc', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: typeColor[n.type] || '#64748b', flexShrink: 0, marginTop: '5px' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '600', fontSize: '13px', color: '#1e293b', marginBottom: '2px' }}>{n.title}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', lineHeight: '1.4' }}>{n.message}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{n.time}</div>
                      </div>
                      {!n.read && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6', flexShrink: 0, marginTop: '5px' }} />}
                    </div>
                  ))}
                </div>
                <div style={{ padding: '10px 16px', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
                  <button onClick={markAllRead} style={{ fontSize: '12px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
                    Mark all as read
                  </button>
                </div>
              </div>
            )}
          </div>

          <button onClick={handleLogout}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: collapsed ? '11px 0' : '11px 12px', justifyContent: collapsed ? 'center' : 'flex-start', background: 'none', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#f87171', fontSize: '13px', fontWeight: '600' }}
            onMouseEnter={e => e.currentTarget.style.background = '#ef444420'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}>
            <span style={{ fontSize: '16px', flexShrink: 0 }}>🚪</span>
            {!collapsed && <span>Logout</span>}
          </button>
        </div>

      </div>

      <div style={{ flex: 1, overflowY: 'auto', background: '#f1f5f9' }}>
        {children}
      </div>

    </div>
  );
}
