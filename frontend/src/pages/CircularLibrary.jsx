import React, { useState, useEffect } from 'react';
import axios from 'axios';

const impactColor = (i) => i === 'High' ? '#dc2626' : i === 'Medium' ? '#d97706' : '#16a34a';
const regColor    = (r) => r === 'RBI' ? '#1d4ed8' : r === 'SEBI' ? '#7c3aed' : r === 'IRDAI' ? '#059669' : '#374151';

export default function CircularLibrary() {
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [filter, setFilter]       = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8000/api/v1/circulars', {
          headers: { Authorization: 'Bearer ' + token }
        });
        setCirculars(res.data.circulars || []);
      } catch (e) {
        setError('Failed to load circulars. Please refresh.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const regulators = ['All', 'RBI', 'SEBI', 'IRDAI'];
  const filtered = filter === 'All' ? circulars : circulars.filter(c => c.regulator === filter);

  return (
    <div style={{ padding: '24px', backgroundColor: '#f8fafc', minHeight: '100vh' }}>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b' }}>Circular Library</h1>
        <p style={{ color: '#64748b', marginTop: '4px' }}>RBI, SEBI and IRDAI regulatory circulars</p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', alignItems: 'center' }}>
        {regulators.map(r => (
          <button key={r} onClick={() => setFilter(r)} style={{
            padding: '8px 20px', borderRadius: '20px', border: 'none', cursor: 'pointer',
            backgroundColor: filter === r ? '#1d4ed8' : 'white',
            color: filter === r ? 'white' : '#374151',
            fontWeight: filter === r ? '600' : '400',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>{r}</button>
        ))}
        <span style={{ marginLeft: 'auto', color: '#64748b', fontSize: '14px' }}>
          {filtered.length} circulars
        </span>
      </div>

      {loading && <p style={{ color: '#64748b' }}>Loading circulars...</p>}
      {error   && <p style={{ color: '#dc2626' }}>{error}</p>}

      <div style={{ display: 'grid', gap: '16px' }}>
        {filtered.map(c => (
          <div key={c.id} style={{
            backgroundColor: 'white', borderRadius: '10px', padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid ' + regColor(c.regulator)
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span style={{ backgroundColor: regColor(c.regulator), color: 'white', padding: '2px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700' }}>
                    {c.regulator}
                  </span>
                  <span style={{ backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 10px', borderRadius: '12px', fontSize: '11px' }}>
                    {c.category}
                  </span>
                  <span style={{ backgroundColor: impactColor(c.impact) + '22', color: impactColor(c.impact), padding: '2px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '600' }}>
                    {c.impact} Impact
                  </span>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', margin: '0 0 4px 0' }}>{c.title}</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px 0' }}>{c.circular_number} | {c.date}</p>
                <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>{c.summary}</p>
              </div>
              <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', marginLeft: '16px', whiteSpace: 'nowrap' }}>
                {c.status}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
              {(c.tags || []).map(tag => (
                <span key={tag} style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: '8px', fontSize: '11px' }}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
