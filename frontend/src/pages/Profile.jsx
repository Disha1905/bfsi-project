import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getToken } from '../utils/api';

export default function Profile() {
  const { user, login } = useAuth();
  const [tab,     setTab]     = useState('profile');
  const [name,    setName]    = useState((user && user.name) || '');
  const [email,   setEmail]   = useState((user && user.email) || '');
  const [oldPwd,  setOldPwd]  = useState('');
  const [newPwd,  setNewPwd]  = useState('');
  const [confirm, setConfirm] = useState('');
  const [toast,   setToast]   = useState('');
  const [toastOk, setToastOk] = useState(true);
  const [saving,  setSaving]  = useState(false);

  function showToast(msg, ok) {
    setToast(msg); setToastOk(ok !== false);
    setTimeout(function() { setToast(''); }, 3500);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!name.trim()) { showToast('Name cannot be empty', false); return; }
    setSaving(true);
    await new Promise(function(r) { setTimeout(r, 600); });
    login(Object.assign({}, user, { name: name, email: email }), getToken());
    showToast('Profile updated successfully');
    setSaving(false);
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!oldPwd || !newPwd || !confirm) { showToast('Fill in all fields', false); return; }
    if (newPwd !== confirm)             { showToast('New passwords do not match', false); return; }
    if (newPwd.length < 8)             { showToast('Password must be at least 8 characters', false); return; }
    setSaving(true);
    await new Promise(function(r) { setTimeout(r, 700); });
    showToast('Password changed successfully');
    setOldPwd(''); setNewPwd(''); setConfirm('');
    setSaving(false);
  }

  var S = {
    page:   { padding: '24px', fontFamily: 'Arial, sans-serif', color: '#f8fafc', maxWidth: '600px' },
    h1:     { fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' },
    sub:    { color: '#94a3b8', fontSize: '14px', marginBottom: '24px' },
    card:   { background: '#111827', border: '1px solid #060913', borderRadius: '12px', padding: '28px' },
    label:  { display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#f8fafc' },
    input:  { width: '100%', padding: '10px 12px', border: '1px solid #060913', borderRadius: '8px', fontSize: '14px', marginBottom: '16px', boxSizing: 'border-box' },
    btn:    { background: '#6366f1', color: '#f8fafc', border: 'none', borderRadius: '8px', padding: '11px 24px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '14px', opacity: saving ? 0.7 : 1 },
    avatar: { width: '80px', height: '80px', borderRadius: '50%', background: '#6366f1', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 'bold', marginBottom: '20px' },
    tabRow: { display: 'flex', gap: '0', marginBottom: '24px', borderBottom: '2px solid #060913' },
  };

  function tabBtn(name, label) {
    var active = tab === name;
    return (
      <button onClick={function() { setTab(name); }} style={{ padding: '10px 20px', border: 'none', borderBottom: active ? '2px solid #6366f1' : '2px solid transparent', background: 'transparent', color: active ? '#6366f1' : '#94a3b8', fontWeight: active ? '700' : '400', cursor: 'pointer', fontSize: '14px', marginBottom: '-2px' }}>
        {label}
      </button>
    );
  }

  var initials = (name || 'U').charAt(0).toUpperCase();

  return (
    <div style={S.page}>
      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', background: toastOk ? '#166534' : '#991b1b', color: '#f8fafc', padding: '12px 20px', borderRadius: '8px', fontSize: '14px', zIndex: 9999 }}>
          {toast}
        </div>
      )}

      <div style={S.h1}>My Profile</div>
      <div style={S.sub}>Update your personal information and account settings</div>

      <div style={{ ...S.avatar }}>{initials}</div>

      <div style={S.tabRow}>
        {tabBtn('profile',  'Profile Info')}
        {tabBtn('password', 'Change Password')}
      </div>

      {tab === 'profile' && (
        <div style={S.card}>
          <form onSubmit={handleSaveProfile}>
            <label style={S.label}>Full Name</label>
            <input style={S.input} value={name} onChange={function(e) { setName(e.target.value); }} placeholder="Your full name" />
            <label style={S.label}>Email Address</label>
            <input style={S.input} value={email} onChange={function(e) { setEmail(e.target.value); }} placeholder="your@email.com" type="email" />
            <label style={S.label}>Role</label>
            <input style={{ ...S.input, background: '#060913', color: '#94a3b8' }} value={(user && user.role) || 'Compliance Officer'} disabled />
            <button type="submit" style={S.btn} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </form>
        </div>
      )}

      {tab === 'password' && (
        <div style={S.card}>
          <form onSubmit={handleChangePassword}>
            <label style={S.label}>Current Password</label>
            <input style={S.input} type="password" value={oldPwd} onChange={function(e) { setOldPwd(e.target.value); }} placeholder="Enter current password" />
            <label style={S.label}>New Password</label>
            <input style={S.input} type="password" value={newPwd} onChange={function(e) { setNewPwd(e.target.value); }} placeholder="Minimum 8 characters" />
            <label style={S.label}>Confirm New Password</label>
            <input style={S.input} type="password" value={confirm} onChange={function(e) { setConfirm(e.target.value); }} placeholder="Repeat new password" />
            <button type="submit" style={S.btn} disabled={saving}>{saving ? 'Updating...' : 'Update Password'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
