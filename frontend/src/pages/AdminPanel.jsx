import React, { useState } from 'react';
import { api } from '../utils/api';

const INITIAL_USERS = [
  { id: 1, name: 'Disha Sharma',  email: 'disha2@test.com',       role: 'Admin',              status: 'Active',   lastLogin: '2026-11-24 09:01', joined: '2026-08-01' },
  { id: 2, name: 'Raj Mehta',     email: 'analyst@bfsi.com',      role: 'Analyst',            status: 'Active',   lastLogin: '2026-11-24 10:05', joined: '2026-08-15' },
  { id: 3, name: 'Priya Nair',    email: 'admin@bfsi.com',        role: 'Admin',              status: 'Active',   lastLogin: '2026-11-23 16:30', joined: '2026-07-20' },
  { id: 4, name: 'Karan Patel',   email: 'compliance@bfsi.com',   role: 'Compliance Officer', status: 'Inactive', lastLogin: '2026-11-15 11:00', joined: '2026-09-01' },
  { id: 5, name: 'Sneha Gupta',   email: 'risk@bfsi.com',         role: 'Risk Manager',       status: 'Active',   lastLogin: '2026-11-22 14:45', joined: '2026-09-10' },
];

const ROLES = ['Admin', 'Analyst', 'Compliance Officer', 'Risk Manager', 'Viewer'];

const SYSTEM_HEALTH = [
  { label: 'FastAPI AI Engine',      status: 'Online', uptime: '99.8%', latency: '120ms' },
  { label: 'Node.js Alert Gateway',  status: 'Online', uptime: '99.5%', latency: '45ms'  },
  { label: 'PostgreSQL 15',          status: 'Online', uptime: '99.9%', latency: '8ms'   },
  { label: 'MongoDB Document Store', status: 'Online', uptime: '99.7%', latency: '12ms'  },
  { label: 'Redis Pub/Sub Cache',    status: 'Online', uptime: '100%',  latency: '2ms'   },
  { label: 'FAISS + Llama3 RAG',     status: 'Online', uptime: '98.9%', latency: '340ms' },
];

export default function AdminPanel() {
  const [users, setUsers]         = useState(INITIAL_USERS);
  const [search, setSearch]       = useState('');
  const [activeTab, setActiveTab] = useState('users');
  const [editUser, setEditUser]   = useState(null);
  const [editRole, setEditRole]   = useState('');
  const [toast, setToast]         = useState('');
  const [bench, setBench]         = useState(null);
  const [runningBench, setRunningBench] = useState(false);

  const [settings, setSettings] = useState({
    emailAlerts:     true,
    smsAlerts:       false,
    autoLogout:      true,
    twoFactor:       true,
    maintenanceMode: false,
  });

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  async function runEval() {
    setRunningBench(true);
    try {
      const res = await api.get('/api/v1/ai/benchmark');
      setBench(res.data);
      showToast('RAGAS faithfulness evaluation completed');
    } catch (e) {
      showToast('Evaluation failed — check backend logs');
    } finally {
      setRunningBench(false);
    }
  }

  function handleToggleStatus(userId) {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const newStatus = u.status === 'Active' ? 'Inactive' : 'Active';
        showToast(u.name + ' is now ' + newStatus);
        return { ...u, status: newStatus };
      }
      return u;
    }));
  }

  function handleOpenEdit(u) {
    setEditUser(u);
    setEditRole(u.role);
  }

  function handleSaveEdit() {
    setUsers(prev => prev.map(u => u.id === editUser.id ? { ...u, role: editRole } : u));
    showToast(editUser.name + ' role updated to ' + editRole);
    setEditUser(null);
  }

  function handleSettingToggle(key) {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    showToast('Setting updated');
  }

  const filteredUsers = users.filter(u => {
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
  });

  const styles = {
    page:       { padding: '24px', fontFamily: 'Inter, Segoe UI, sans-serif', color: '#f8fafc', backgroundColor: '#060913', minHeight: '100vh' },
    heading:    { fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' },
    subheading: { color: '#94a3b8', marginBottom: '24px', fontSize: '14px' },
    statRow:    { display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' },
    statCard:   { background: '#111827', border: '1px solid #1e293b', borderRadius: '10px', padding: '20px', flex: '1', minWidth: '150px' },
    statNum:    { fontSize: '28px', fontWeight: 'bold', color: '#6366f1' },
    statLbl:    { fontSize: '13px', color: '#94a3b8', marginTop: '4px' },
    tabRow:     { display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #1e293b' },
    card:       { background: '#111827', border: '1px solid #1e293b', borderRadius: '10px', padding: '20px' },
    table:      { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
    th:         { textAlign: 'left', padding: '10px 12px', background: '#0b101d', borderBottom: '1px solid #1e293b', fontWeight: '600', color: '#94a3b8', fontSize: '12px' },
    td:         { padding: '12px', borderBottom: '1px solid #1e293b', verticalAlign: 'middle' },
    editBtn:    { background: '#4f46e5', color: '#f8fafc', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', marginRight: '6px' },
    disableBtn: { border: '1px solid #334155', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', background: '#1e293b' },
    overlay:    { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    modal:      { background: '#111827', border: '1px solid #1e293b', borderRadius: '12px', padding: '28px', width: '380px' },
    modalTitle: { fontSize: '18px', fontWeight: 'bold', marginBottom: '6px' },
    modalSub:   { fontSize: '13px', color: '#94a3b8', marginBottom: '20px' },
    label:      { display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#f8fafc' },
    select:     { width: '100%', padding: '10px 12px', border: '1px solid #334155', borderRadius: '8px', fontSize: '14px', marginBottom: '20px', backgroundColor: '#1e293b', color: '#f8fafc' },
    saveBtn:    { background: '#4f46e5', color: '#f8fafc', border: 'none', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontWeight: '600', marginRight: '10px' },
    cancelBtn:  { background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontWeight: '600' },
    toast:      { position: 'fixed', bottom: '24px', right: '24px', background: '#1e293b', border: '1px solid #334155', color: '#f8fafc', padding: '12px 20px', borderRadius: '8px', fontSize: '14px', zIndex: 2000 },
    healthGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' },
    healthCard: { border: '1px solid #1e293b', borderRadius: '10px', padding: '16px', background: '#0b101d' },
    dot:        { width: '10px', height: '10px', borderRadius: '50%', display: 'inline-block', marginRight: '8px' },
    settingRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #1e293b' },
    toggle:     { width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' },
  };

  function tabStyle(name) {
    return {
      padding: '10px 20px',
      border: 'none',
      borderBottom: activeTab === name ? '2px solid #6366f1' : '2px solid transparent',
      background: 'transparent',
      color: activeTab === name ? '#818cf8' : '#94a3b8',
      fontWeight: activeTab === name ? '700' : '500',
      cursor: 'pointer',
      fontSize: '14px',
    };
  }

  return (
    <div style={styles.page}>
      {toast && <div style={styles.toast}>{toast}</div>}

      {editUser && (
        <div style={styles.overlay} onClick={() => setEditUser(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalTitle}>Edit User</div>
            <div style={styles.modalSub}>{editUser.name} &mdash; {editUser.email}</div>
            <label style={styles.label}>Role</label>
            <select style={styles.select} value={editRole} onChange={e => setEditRole(e.target.value)}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <div style={{ display: 'flex' }}>
              <button style={styles.saveBtn} onClick={handleSaveEdit}>Save Changes</button>
              <button style={styles.cancelBtn} onClick={() => setEditUser(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div style={styles.heading}>System &amp; AI Model Governance</div>
      <div style={styles.subheading}>Benchmark RAG faithfulness, monitor microservice health, and manage RBAC permissions</div>

      {/* RAGAS BENCHMARK CARD */}
      <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc' }}>RAGAS-Style Retrieval &amp; Hallucination Benchmark</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>Live evaluation across 5 RBI, SEBI, PMLA, and IRDAI ground-truth compliance queries</div>
          </div>
          <button onClick={runEval} disabled={runningBench} style={{ padding: '9px 18px', borderRadius: '8px', backgroundColor: '#4f46e5', color: '#f8fafc', fontWeight: 600, fontSize: '13px', cursor: 'pointer', border: 'none' }}>
            {runningBench ? 'Evaluating FAISS + LLM...' : '▶ Run Live Evaluation'}
          </button>
        </div>

        {bench && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px', marginTop: '16px' }}>
            <div style={{ backgroundColor: '#060913', padding: '14px', borderRadius: '10px', border: '1px solid #1e293b' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Faithfulness</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>{bench.metrics.faithfulness_score}%</div>
            </div>
            <div style={{ backgroundColor: '#060913', padding: '14px', borderRadius: '10px', border: '1px solid #1e293b' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Citation Precision</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#818cf8', marginTop: '4px' }}>{bench.metrics.citation_precision}%</div>
            </div>
            <div style={{ backgroundColor: '#060913', padding: '14px', borderRadius: '10px', border: '1px solid #1e293b' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Context Recall</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#38bdf8', marginTop: '4px' }}>{bench.metrics.context_recall}%</div>
            </div>
            <div style={{ backgroundColor: '#060913', padding: '14px', borderRadius: '10px', border: '1px solid #1e293b' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Hallucination Rate</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#f59e0b', marginTop: '4px' }}>{bench.metrics.hallucination_rate}%</div>
            </div>
            <div style={{ backgroundColor: '#060913', padding: '14px', borderRadius: '10px', border: '1px solid #1e293b' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>P95 Latency</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>{bench.metrics.p95_latency_ms} ms</div>
            </div>
          </div>
        )}
      </div>

      {/* STAT CARDS */}
      <div style={styles.statRow}>
        <div style={styles.statCard}><div style={styles.statNum}>{users.length}</div><div style={styles.statLbl}>Total Users</div></div>
        <div style={styles.statCard}><div style={styles.statNum}>{users.filter(u => u.status === 'Active').length}</div><div style={styles.statLbl}>Active Users</div></div>
        <div style={styles.statCard}><div style={styles.statNum}>{users.filter(u => u.role === 'Admin').length}</div><div style={styles.statLbl}>Admins</div></div>
        <div style={styles.statCard}><div style={{ ...styles.statNum, color: '#10b981' }}>{SYSTEM_HEALTH.length}</div><div style={styles.statLbl}>Services Online</div></div>
      </div>

      {/* TABS */}
      <div style={styles.tabRow}>
        <button style={tabStyle('users')}    onClick={() => setActiveTab('users')}>User Management</button>
        <button style={tabStyle('health')}   onClick={() => setActiveTab('health')}>System Health</button>
        <button style={tabStyle('settings')} onClick={() => setActiveTab('settings')}>Settings</button>
      </div>

      {activeTab === 'users' && (
        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontWeight: '700', fontSize: '16px' }}>Platform Users</span>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ padding: '8px 12px', border: '1px solid #334155', borderRadius: '8px', fontSize: '14px', width: '200px' }} />
              <button style={{ ...styles.editBtn, background: '#10b981' }} onClick={() => showToast('Invite sent via SMTP gateway')}>+ Invite User</button>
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
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td style={styles.td}><div style={{ fontWeight: '600' }}>{u.name}</div></td>
                  <td style={{ ...styles.td, color: '#94a3b8' }}>{u.email}</td>
                  <td style={styles.td}>
                    <span style={{ background: '#1e293b', color: '#c4b5fd', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ background: '#1e293b', color: u.status === 'Active' ? '#4ade80' : '#f87171', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                      {u.status}
                    </span>
                  </td>
                  <td style={{ ...styles.td, color: '#94a3b8', fontSize: '13px' }}>{u.lastLogin}</td>
                  <td style={{ ...styles.td, color: '#94a3b8', fontSize: '13px' }}>{u.joined}</td>
                  <td style={styles.td}>
                    <button style={styles.editBtn} onClick={() => handleOpenEdit(u)}>Edit</button>
                    <button
                      style={{
                        ...styles.disableBtn,
                        color: u.status === 'Active' ? '#f87171' : '#4ade80',
                        background: '#1e293b',
                      }}
                      onClick={() => handleToggleStatus(u.id)}
                    >
                      {u.status === 'Active' ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'health' && (
        <div style={styles.card}>
          <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '16px' }}>Service Status</div>
          <div style={styles.healthGrid}>
            {SYSTEM_HEALTH.map(svc => (
              <div key={svc.label} style={styles.healthCard}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ ...styles.dot, background: '#22c55e' }}></span>
                  <span style={{ fontWeight: '600', fontSize: '14px' }}>{svc.label}</span>
                </div>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>Status: <strong style={{ color: '#4ade80' }}>{svc.status}</strong></div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Uptime: {svc.uptime}</div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Latency: {svc.latency}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div style={styles.card}>
          <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>Platform Settings</div>
          <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>Toggle platform-wide configuration options</div>
          {[
            { key: 'emailAlerts',     label: 'Email Alerts',     desc: 'Send email notifications for critical events' },
            { key: 'smsAlerts',       label: 'SMS Alerts',       desc: 'Send SMS for high-priority compliance alerts' },
            { key: 'autoLogout',      label: 'Auto Logout',      desc: 'Automatically log out after 30 minutes of inactivity' },
            { key: 'twoFactor',       label: 'Two-Factor Auth',  desc: 'Require 2FA for all admin accounts' },
            { key: 'maintenanceMode', label: 'Maintenance Mode', desc: 'Put the platform in read-only maintenance mode' },
          ].map(s => {
            const on = settings[s.key];
            return (
              <div key={s.key} style={styles.settingRow}>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px' }}>{s.label}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{s.desc}</div>
                </div>
                <button onClick={() => handleSettingToggle(s.key)} style={{ ...styles.toggle, background: on ? '#4f46e5' : '#1e293b' }}>
                  <span style={{ position: 'absolute', top: '3px', left: on ? '22px' : '3px', width: '18px', height: '18px', borderRadius: '50%', background: '#f8fafc', transition: 'left 0.2s' }}></span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
