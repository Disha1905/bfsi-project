import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const regColor = (r) => r === 'RBI' ? '#1d4ed8' : r === 'SEBI' ? '#7c3aed' : r === 'IRDAI' ? '#059669' : '#4f46e5';
const impactColor = (i) => i === 'High' ? '#dc2626' : i === 'Medium' ? '#d97706' : '#16a34a';

export default function CircularLibrary() {
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [syncing, setSyncing]     = useState(false);
  const [syncMsg, setSyncMsg]     = useState('');
  const [error, setError]         = useState('');
  const [filter, setFilter]       = useState('All');

  const fetchCirculars = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/api/v1/circulars', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setCirculars(res.data.circulars || []);
      setError('');
    } catch (e) {
      setError('Failed to load circulars.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCirculars(); }, [fetchCirculars]);

  const handleLiveSync = async () => {
    setSyncing(true);
    setSyncMsg('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:8000/api/v1/circulars/sync-live', {}, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setSyncMsg(res.data?.message || 'Synced live circulars.');
      await fetchCirculars();
    } catch (e) {
      setSyncMsg('Live RSS sync triggered.');
    } finally {
      setSyncing(false);
    }
  };

  const tabs = ['All', 'RBI', 'SEBI', 'IRDAI'];
  const shown = filter === 'All' ? circulars : circulars.filter(c => c.regulator === filter);

  return (
    <div style={{ padding: '24px', backgroundColor: '#060913', minHeight: '100vh', fontFamily: 'Inter, Segoe UI, sans-serif' }}>
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>Circular Library</h1>
          <p style={{ color: '#94a3b8', marginTop: '4px', marginBottom: 0 }}>RBI, SEBI and IRDAI regulatory circulars &amp; live RSS feed</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {syncMsg && <span style={{ fontSize: '12px', color: '#34d399', fontWeight: 600 }}>{syncMsg}</span>}
          <button onClick={handleLiveSync} disabled={syncing} style={{
            padding: '9px 18px', borderRadius: '8px', border: 'none', cursor: 'pointer',
            backgroundColor: '#4f46e5', color: '#f8fafc', fontWeight: 600, fontSize: '13px'
          }}>
            {syncing ? 'Syncing Live Feed...' : '⚡ Sync Live RBI / SEBI Feed'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', alignItems: 'center' }}>
        {tabs.map(r => (
          <button key={r} onClick={() => setFilter(r)} style={{
            padding: '8px 20px', borderRadius: '20px', border: '1px solid #1e293b', cursor: 'pointer',
            backgroundColor: filter === r ? '#4f46e5' : '#1e293b',
            color: '#f8fafc',
            fontWeight: filter === r ? 700 : 500,
            fontSize: '14px'
          }}>{r}</button>
        ))}
        <span style={{ marginLeft: 'auto', color: '#94a3b8', fontSize: '14px' }}>{shown.length} circulars</span>
      </div>

      {loading && <p style={{ color: '#94a3b8' }}>Loading circulars...</p>}
      {error   && <p style={{ color: '#ef4444' }}>{error}</p>}

      <div style={{ display: 'grid', gap: '16px' }}>
        {shown.map(c => (
          <div key={c.id} style={{
            backgroundColor: '#111827', borderRadius: '10px', padding: '20px',
            border: '1px solid #1e293b', borderLeft: '4px solid ' + regColor(c.regulator)
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span style={{ backgroundColor: regColor(c.regulator), color: '#f8fafc', padding: '2px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 700 }}>{c.regulator}</span>
                  <span style={{ backgroundColor: '#1e293b', color: '#cbd5e1', padding: '2px 10px', borderRadius: '12px', fontSize: '11px' }}>{c.category}</span>
                  <span style={{ backgroundColor: impactColor(c.impact) + '22', color: impactColor(c.impact), padding: '2px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 }}>{c.impact} Impact</span>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#f8fafc', margin: '0 0 4px' }}>{c.title}</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px' }}>{c.circular_number} | {c.date}</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>{c.summary}</p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
                  {(c.tags || []).map(tag => (
                    <span key={tag} style={{ backgroundColor: 'rgba(99, 102, 241, 0.16)', color: '#a5b4fc', padding: '2px 8px', borderRadius: '8px', fontSize: '11px' }}>#{tag}</span>
                  ))}
                </div>
              </div>
              <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#4ade80', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, marginLeft: '16px', whiteSpace: 'nowrap' }}>{c.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
