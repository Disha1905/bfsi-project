import { useTheme } from '../context/ThemeContext';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const INITIAL_USERS = [
  { id: 1, name: 'Disha Sharma',  email: 'disha2@test.com',       role: 'Admin',              status: 'Active',   lastLogin: '2024-10-24 09:01', joined: '2024-08-01' },
  { id: 2, name: 'Raj Mehta',     email: 'analyst@bfsi.com',      role: 'Analyst',            status: 'Active',   lastLogin: '2024-10-24 10:05', joined: '2024-08-15' },
  { id: 3, name: 'Priya Nair',    email: 'admin@bfsi.com',        role: 'Admin',              status: 'Active',   lastLogin: '2024-10-23 16:30', joined: '2024-07-20' },
  { id: 4, name: 'Karan Patel',   email: 'compliance@bfsi.com',   role: 'Compliance Officer', status: 'Inactive', lastLogin: '2024-10-15 11:00', joined: '2024-09-01' },
  { id: 5, name: 'Sneha Gupta',   email: 'risk@bfsi.com',         role: 'Risk Manager',       status: 'Active',   lastLogin: '2024-10-22 14:45', joined: '2024-09-10' },
];

const ROLES = ['Admin', 'Analyst', 'Compliance Officer', 'Risk Manager', 'Viewer'];

const SYSTEM_HEALTH = [
  { label: 'FastAPI Backend',      status: 'Online',  uptime: '99.8%', latency: '120ms' },
  { label: 'Node.js Notifications',status: 'Online',  uptime: '99.5%', latency: '45ms'  },
  { label: 'PostgreSQL',           status: 'Online',  uptime: '99.9%', latency: '8ms'   },
  { label: 'MongoDB',              status: 'Online',  uptime: '99.7%', latency: '12ms'  },
  { label: 'Redis Cache',          status: 'Online',  uptime: '100%',  latency: '2ms'   },
  { label: 'Ollama (Llama3)',      status: 'Online',  uptime: '98.2%', latency: '3400ms'},
];

export default function AdminPanel() {
  const { user } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  // --- USER LIST STATE ---
  const [users, setUsers]         = useState(INITIAL_USERS);
  const [search, setSearch]       = useState('');
  const [activeTab, setActiveTab] = useState('users');

  // --- EDIT MODAL STATE ---
  const [editUser, setEditUser]   = useState(null);   // holds the user being edited
  const [editRole, setEditRole]   = useState('');     // holds the selected role in modal

  // --- TOAST STATE ---
  const [toast, setToast]         = useState('');

  // --- SETTINGS STATE ---
  const [settings, setSettings]   = useState({
    emailAlerts:     true,
    smsAlerts:       false,
    autoLogout:      true,
    twoFactor:       false,
    darkMode:        false,
    maintenanceMode: false,
  });

  // -------------------------------------------------------
  // HELPERS
  // -------------------------------------------------------
  function showToast(msg) {
    setToast(msg);
    setTimeout(function() { setToast(''); }, 3000);
  }

  // -------------------------------------------------------
  // DISABLE / ENABLE BUTTON HANDLER
  // What: toggles status between Active and Inactive
  // Why:  lets admin quickly enable or disable a user account
  // -------------------------------------------------------
  function handleToggleStatus(userId) {
    setUsers(function(prev) {
      return prev.map(function(u) {
        if (u.id === userId) {
          var newStatus = u.status === 'Active' ? 'Inactive' : 'Active';
          showToast(u.name + ' is now ' + newStatus);
          return Object.assign({}, u, { status: newStatus });
        }
        return u;
      });
    });
  }

  // -------------------------------------------------------
  // OPEN EDIT MODAL
  // What: sets the user to edit and pre-fills the role dropdown
  // -------------------------------------------------------
  function handleOpenEdit(u) {
    setEditUser(u);
    setEditRole(u.role);
  }

  // -------------------------------------------------------
  // SAVE EDIT
  // What: updates the user's role in the list, closes modal
  // -------------------------------------------------------
  function handleSaveEdit() {
    setUsers(function(prev) {
      return prev.map(function(u) {
        if (u.id === editUser.id) {
          return Object.assign({}, u, { role: editRole });
        }
        return u;
      });
    });
    showToast(editUser.name + ' role updated to ' + editRole);
    setEditUser(null);
  }

  // -------------------------------------------------------
  // SETTINGS TOGGLE
  // -------------------------------------------------------
  function handleSettingToggle(key) {
    setSettings(function(prev) {
      return Object.assign({}, prev, { [key]: !prev[key] });
    });
    showToast('Setting updated');
  }

  // -------------------------------------------------------
  // FILTERED USERS (search box)
  // -------------------------------------------------------
  var filteredUsers = users.filter(function(u) {
    var q = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  // -------------------------------------------------------
  // STATS
  // -------------------------------------------------------
  var totalUsers   = users.length;
  var activeUsers  = users.filter(function(u) { return u.status === 'Active'; }).length;
  var adminCount   = users.filter(function(u) { return u.role === 'Admin'; }).length;

  // -------------------------------------------------------
  // STYLES
  // -------------------------------------------------------
  var styles = {
    page:       { padding: '24px', fontFamily: 'Arial, sans-serif', color: '#f8fafc' },
    heading:    { fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' },
    subheading: { color: '#94a3b8', marginBottom: '24px', fontSize: '14px' },
    statRow:    { display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' },
    statCard:   { background: '#111827', border: '1px solid #060913', borderRadius: '10px', padding: '20px', flex: '1', minWidth: '150px' },
    statNum:    { fontSize: '28px', fontWeight: 'bold', color: '#6366f1' },
    statLbl:    { fontSize: '13px', color: '#94a3b8', marginTop: '4px' },
    tabRow:     { display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '2px solid #060913', paddingBottom: '0' },
    card:       { background: '#111827', border: '1px solid #060913', borderRadius: '10px', padding: '20px' },
    table:      { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
    th:         { textAlign: 'left', padding: '10px 12px', background: '#060913', borderBottom: '1px solid #060913', fontWeight: '600', color: '#94a3b8', fontSize: '12px' },
    td:         { padding: '12px', borderBottom: '1px solid #060913', verticalAlign: 'middle' },
    editBtn:    { background: '#6366f1', color: '#f8fafc', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', marginRight: '6px' },
    disableBtn: { border: '1px solid #060913', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', background: '#111827' },
    // MODAL
    overlay:    { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    modal:      { background: '#111827', borderRadius: '12px', padding: '28px', width: '380px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
    modalTitle: { fontSize: '18px', fontWeight: 'bold', marginBottom: '6px' },
    modalSub:   { fontSize: '13px', color: '#94a3b8', marginBottom: '20px' },
    label:      { display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#f8fafc' },
    select:     { width: '100%', padding: '10px 12px', border: '1px solid #060913', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' },
    saveBtn:    { background: '#6366f1', color: '#f8fafc', border: 'none', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontWeight: '600', marginRight: '10px' },
    cancelBtn:  { background: '#060913', color: '#f8fafc', border: 'none', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontWeight: '600' },
    // TOAST
    toast:      { position: 'fixed', bottom: '24px', right: '24px', background: '#060913', color: '#f8fafc', padding: '12px 20px', borderRadius: '8px', fontSize: '14px', zIndex: 2000, boxShadow: '0 4px 12px rgba(0,0,0,0.3)' },
    // HEALTH
    healthGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' },
    healthCard: { border: '1px solid #060913', borderRadius: '10px', padding: '16px', background: '#060913' },
    dot:        { width: '10px', height: '10px', borderRadius: '50%', display: 'inline-block', marginRight: '8px' },
    // SETTINGS
    settingRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #060913' },
    toggle:     { width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' },
  };

  function tabStyle(name) {
    return {
      padding: '10px 20px',
      border: 'none',
      borderBottom: activeTab === name ? '2px solid #6366f1' : '2px solid transparent',
      background: 'transparent',
      color: activeTab === name ? '#6366f1' : '#94a3b8',
      fontWeight: activeTab === name ? '700' : '400',
      cursor: 'pointer',
      fontSize: '14px',
    };
  }

  function statusBadge(status) {
    var active = status === 'Active';
    return (
      <span style={{ background: active ? '#162032' : '#162032', color: active ? '#166534' : '#991b1b', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
        {status}
      </span>
    );
  }

  // -------------------------------------------------------
  // RENDER
  // -------------------------------------------------------
  return (
    <div style={styles.page}>

      {/* TOAST */}
      {toast && <div style={styles.toast}>{'checkmark ' + toast}</div>}

      {/* EDIT MODAL */}
      {editUser && (
        <div style={styles.overlay} onClick={function() { setEditUser(null); }}>
          <div style={styles.modal} onClick={function(e) { e.stopPropagation(); }}>
            <div style={styles.modalTitle}>Edit User</div>
            <div style={styles.modalSub}>{editUser.name} &mdash; {editUser.email}</div>
            <label style={styles.label}>Role</label>
            <select
              style={styles.select}
              value={editRole}
              onChange={function(e) { setEditRole(e.target.value); }}
            >
              {ROLES.map(function(r) {
                return <option key={r} value={r}>{r}</option>;
              })}
            </select>
            <div style={{ display: 'flex' }}>
              <button style={styles.saveBtn} onClick={handleSaveEdit}>Save Changes</button>
              <button style={styles.cancelBtn} onClick={function() { setEditUser(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div style={styles.heading}>Admin Panel</div>
      <div style={styles.subheading}>Manage users, monitor system health, and configure platform settings</div>

      {/* STAT CARDS */}
      <div style={styles.statRow}>
        <div style={styles.statCard}><div style={styles.statNum}>{totalUsers}</div><div style={styles.statLbl}>Total Users</div></div>
        <div style={styles.statCard}><div style={styles.statNum}>{activeUsers}</div><div style={styles.statLbl}>Active Users</div></div>
        <div style={styles.statCard}><div style={styles.statNum}>{adminCount}</div><div style={styles.statLbl}>Admins</div></div>
        <div style={styles.statCard}><div style={{ ...styles.statNum, color: '#10b981' }}>{SYSTEM_HEALTH.length}</div><div style={styles.statLbl}>Services Online</div></div>
      </div>

      {/* TABS */}
      <div style={styles.tabRow}>
        <button style={tabStyle('users')}   onClick={function() { setActiveTab('users');   }}>User Management</button>
        <button style={tabStyle('health')}  onClick={function() { setActiveTab('health');  }}>System Health</button>
        <button style={tabStyle('settings')}onClick={function() { setActiveTab('settings');}}>Settings</button>
      </div>

      {/* ---- TAB: USER MANAGEMENT ---- */}
      {activeTab === 'users' && (
        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontWeight: '700', fontSize: '16px' }}>Platform Users</span>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                placeholder="Search users..."
                value={search}
                onChange={function(e) { setSearch(e.target.value); }}
                style={{ padding: '8px 12px', border: '1px solid #060913', borderRadius: '8px', fontSize: '14px', width: '200px' }}
              />
              <button style={{ ...styles.editBtn, background: '#10b981' }} onClick={function() { showToast('Invite User feature coming soon - connect to your email provider'); }}>+ Invite User</button>
            </div>
          </div>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Last Login</th>
                <th style={styles.th}>Joined</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(function(u) {
                return (
                  <tr key={u.id} style={{ background: u.status === 'Inactive' ? '#111827' : '#111827' }}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: '600' }}>{u.name}</div>
                    </td>
                    <td style={{ ...styles.td, color: '#94a3b8' }}>{u.email}</td>
                    <td style={styles.td}>
                      <span style={{ background: '#ede9fe', color: '#5b21b6', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={styles.td}>{statusBadge(u.status)}</td>
                    <td style={{ ...styles.td, color: '#94a3b8', fontSize: '13px' }}>{u.lastLogin}</td>
                    <td style={{ ...styles.td, color: '#94a3b8', fontSize: '13px' }}>{u.joined}</td>
                    <td style={styles.td}>
                      {/* EDIT BUTTON — opens modal */}
                      <button
                        style={styles.editBtn}
                        onClick={function() { handleOpenEdit(u); }}
                      >
                        Edit
                      </button>
                      {/* DISABLE / ENABLE BUTTON — toggles status */}
                      <button
                        style={{
                          ...styles.disableBtn,
                          color:            u.status === 'Active' ? '#dc2626' : '#10b981',
                          borderColor:      u.status === 'Active' ? '#060913' : '#bbf7d0',
                          background:       u.status === 'Active' ? '#fff5f5' : '#162032',
                        }}
                        onClick={function() { handleToggleStatus(u.id); }}
                      >
                        {u.status === 'Active' ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredUsers.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No users match your search.</div>
          )}
        </div>
      )}

      {/* ---- TAB: SYSTEM HEALTH ---- */}
      {activeTab === 'health' && (
        <div style={styles.card}>
          <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '16px' }}>Service Status</div>
          <div style={styles.healthGrid}>
            {SYSTEM_HEALTH.map(function(svc) {
              var online = svc.status === 'Online';
              return (
                <div key={svc.label} style={styles.healthCard}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ ...styles.dot, background: online ? '#22c55e' : '#ef4444' }}></span>
                    <span style={{ fontWeight: '600', fontSize: '14px' }}>{svc.label}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#94a3b8' }}>Status: <strong style={{ color: online ? '#16a34a' : '#dc2626' }}>{svc.status}</strong></div>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Uptime: {svc.uptime}</div>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Latency: {svc.latency}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---- TAB: SETTINGS ---- */}
      {activeTab === 'settings' && (
        <div style={styles.card}>
          <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>Platform Settings</div>
          <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>Toggle platform-wide configuration options</div>

          {[
            { key: 'emailAlerts',     label: 'Email Alerts',      desc: 'Send email notifications for critical events' },
            { key: 'smsAlerts',       label: 'SMS Alerts',        desc: 'Send SMS for high-priority compliance alerts' },
            { key: 'autoLogout',      label: 'Auto Logout',       desc: 'Automatically log out after 30 minutes of inactivity' },
            { key: 'twoFactor',       label: 'Two-Factor Auth',   desc: 'Require 2FA for all admin accounts' },
            { key: 'darkMode', label: 'Dark Mode',         desc: 'Enable dark theme across the platform' },
            { key: 'maintenanceMode', label: 'Maintenance Mode',  desc: 'Put the platform in read-only maintenance mode' },
          ].map(function(s) {
            var on = settings[s.key];
            return (
              <div key={s.key} style={styles.settingRow}>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px' }}>{s.label}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{s.desc}</div>
                </div>
                <button
                  onClick={function() { handleSettingToggle(s.key); }}
                  style={{
                    ...styles.toggle,
                    background: on ? '#6366f1' : '#060913',
                  }}
                  title={on ? 'Click to disable' : 'Click to enable'}
                >
                  <span style={{
                    position: 'absolute',
                    top: '3px',
                    left: on ? '22px' : '3px',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: '#111827',
                    transition: 'left 0.2s',
                  }}></span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


