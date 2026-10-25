import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { path: '/dashboard',   icon: 'chart',  label: 'Dashboard'           },
  { path: '/chat',        icon: 'robot',  label: 'AI Chat Q&A'         },
  { path: '/anomaly',     icon: 'search', label: 'Anomaly Monitor'      },
  { path: '/risk',        icon: 'warn',   label: 'Risk Intelligence'    },
  { path: '/circulars',   icon: 'doc',    label: 'Circular Library'     },
  { path: '/tasks',       icon: 'check',  label: 'Task Manager'         },
  { path: '/calendar',    icon: 'cal',    label: 'Compliance Calendar'  },
  { path: '/audit',       icon: 'lock',   label: 'Audit Trail'          },
  { path: '/reports',     icon: 'report', label: 'Reports'              },
  { path: '/impact',      icon: 'target', label: 'Impact Analyzer'      },
  { path: '/admin',       icon: 'gear',   label: 'Admin Panel'          },
  { path: '/contract-scanner', icon: 'contract', label: 'Contract Scanner' },
  { path: '/fraud-alerts',      icon: 'fraud',    label: 'Fraud Alerts' },
];

const ICONS = {
  chart:'📊', robot:'🤖', search:'🔍', warn:'⚠️', doc:'📄',
  check:'✅', cal:'📅', lock:'🔒', report:'📑', target:'🎯', gear:'⚙️', upload:'📁', user:'👤', contract:'📋', fraud:'🚨',
};

export default function Sidebar() {
  const navigate     = useNavigate();
  const location     = useLocation();
  const { user, logout } = useAuth();
  const bellRef      = useRef(null);

  const [collapsed,      setCollapsed]      = useState(false);
  const [notifications,  setNotifications]  = useState([]);
  const [unread,         setUnread]         = useState(0);
  const [showBell,       setShowBell]       = useState(false);
  const [toast,          setToast]          = useState('');
  const [markingRead,    setMarkingRead]    = useState(false);

  function showToast(msg) {
    setToast(msg);
    setTimeout(function() { setToast(''); }, 3000);
  }

  function fetchNotifications() {
    fetch('http://localhost:4000/notifications')
      .then(function(r) { return r.json(); })
      .then(function(data) {
        setNotifications(data.notifications || []);
        setUnread(data.unread || 0);
      })
      .catch(function() {});
  }

  useEffect(function() {
    fetchNotifications();
    var interval = setInterval(fetchNotifications, 30000);
    return function() { clearInterval(interval); };
  }, []);

  useEffect(function() {
    function handleClickOutside(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowBell(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return function() { document.removeEventListener('mousedown', handleClickOutside); };
  }, []);

  function handleMarkAllRead() {
    setMarkingRead(true);
    fetch('http://localhost:4000/notifications/read', { method: 'POST' })
      .then(function(r) { return r.json(); })
      .then(function() {
        setNotifications(function(prev) {
          return prev.map(function(n) { return Object.assign({}, n, { read: true }); });
        });
        setUnread(0);
        showToast('All notifications marked as read');
      })
      .catch(function() { showToast('Could not reach notification service'); })
      .finally(function() { setMarkingRead(false); });
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function dotColor(type) {
    if (type === 'alert')   return '#ef4444';
    if (type === 'warning') return '#f59e0b';
    if (type === 'success') return '#10b981';
    return '#6366f1';
  }

  var W = collapsed ? '64px' : '240px';

  return (
    <div style={{ width: W, minHeight: '100vh', background: '#1e1e2e', color: '#fff', display: 'flex', flexDirection: 'column', transition: 'width 0.25s', overflow: 'hidden', position: 'relative', flexShrink: 0 }}>

      {/* TOAST */}
      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', background: '#1e293b', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontSize: '14px', zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
          {toast}
        </div>
      )}

      {/* HEADER */}
      <div style={{ padding: '16px 12px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {!collapsed && <span style={{ fontWeight: 'bold', fontSize: '15px' }}>🏦 BFSI Compliance</span>}
        <button onClick={function() { setCollapsed(function(p) { return !p; }); }} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '16px', marginLeft: collapsed ? 'auto' : '0' }}>
          {collapsed ? '▶' : '◀'}
        </button>
      </div>

      {/* USER INFO */}
      {!collapsed && user && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', fontSize: '13px' }}>
          <div style={{ color: '#a0aec0', marginBottom: '2px' }}>Logged in as</div>
          <div style={{ fontWeight: '600' }}>{user.name || user.email?.split('@')[0] || 'User'}</div>
          <div style={{ color: '#718096', fontSize: '12px' }}>{user.email}</div>
        </div>
      )}

      {/* NAV ITEMS */}
      <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {NAV_ITEMS.map(function(item) {
          var active = location.pathname === item.path;
          return (
            <div
              key={item.path}
              onClick={function() { navigate(item.path); }}
              title={collapsed ? item.label : ''}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '11px 16px', cursor: 'pointer',
                background: active ? 'rgba(99,102,241,0.25)' : 'transparent',
                borderLeft: active ? '3px solid #6366f1' : '3px solid transparent',
                color: active ? '#a5b4fc' : '#cbd5e1',
                transition: 'background 0.15s',
                fontSize: '14px',
              }}
            >
              <span style={{ fontSize: '17px', flexShrink: 0 }}>{ICONS[item.icon]}</span>
              {!collapsed && <span>{item.label}</span>}
            </div>
          );
        })}
      </nav>

      {/* NOTIFICATION BELL */}
      <div ref={bellRef} style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
        <div
          onClick={function() { setShowBell(function(p) { return !p; }); }}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '8px', borderRadius: '8px', color: '#cbd5e1', position: 'relative' }}
        >
          <span style={{ fontSize: '18px' }}>🔔</span>
          {unread > 0 && (
            <span style={{ position: 'absolute', top: '4px', left: '20px', background: '#ef4444', color: '#fff', borderRadius: '50%', width: '16px', height: '16px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {unread}
            </span>
          )}
          {!collapsed && <span style={{ fontSize: '14px' }}>Notifications</span>}
        </div>

        {/* BELL DROPDOWN */}
        {showBell && (
          <div style={{ position: 'absolute', bottom: '60px', left: collapsed ? '70px' : '10px', width: '300px', background: '#fff', color: '#1e293b', borderRadius: '10px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', zIndex: 1000, overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '700', fontSize: '14px' }}>Notifications</span>
              <button
                onClick={handleMarkAllRead}
                disabled={markingRead || unread === 0}
                style={{ fontSize: '12px', color: unread === 0 ? '#94a3b8' : '#6366f1', background: 'none', border: 'none', cursor: unread === 0 ? 'default' : 'pointer', fontWeight: '600' }}
              >
                {markingRead ? 'Marking...' : 'Mark all read'}
              </button>
            </div>
            <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
              {notifications.length === 0 && (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>No notifications</div>
              )}
              {notifications.map(function(n) {
                return (
                  <div key={n.id} style={{ padding: '10px 16px', borderBottom: '1px solid #f1f5f9', background: n.read ? '#fff' : '#f8f9ff', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: dotColor(n.type), flexShrink: 0, marginTop: '5px' }}></span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: n.read ? '400' : '600' }}>{n.title}</div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{n.message}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{n.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* LOGOUT */}
      <div
        onClick={handleLogout}
        style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', color: '#f87171', fontSize: '14px' }}
      >
        <span style={{ fontSize: '17px' }}>🚪</span>
        {!collapsed && <span>Logout</span>}
      </div>
    </div>
  );
}

