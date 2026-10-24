import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CircularLibrary = () => {
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [fetching, setFetching] = useState(false);

  const fetchCirculars = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/api/v1/circulars', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setCirculars(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch circulars', err);
      setError('Could not load circulars.');
      setLoading(false);
    }
  };

  const triggerFetch = async () => {
    try {
      setFetching(true);
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8000/api/v1/circulars/fetch', {}, {
        headers: { Authorization: 'Bearer ' + token }
      });
      await fetchCirculars();
      setFetching(false);
    } catch (err) {
      console.error('Fetch failed', err);
      setFetching(false);
    }
  };

  useEffect(() => { fetchCirculars(); }, []);

  const filtered = circulars.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.regulator?.toLowerCase().includes(search.toLowerCase())
  );

  const regulatorColor = (reg) => {
    if (reg === 'RBI') return { backgroundColor: '#dbeafe', color: '#1d4ed8' };
    if (reg === 'SEBI') return { backgroundColor: '#dcfce7', color: '#166534' };
    if (reg === 'IRDAI') return { backgroundColor: '#fef9c3', color: '#92400e' };
    return { backgroundColor: '#f3e8ff', color: '#7e22ce' };
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>Regulatory Circular Library</h1>
        <button
          onClick={triggerFetch}
          disabled={fetching}
          style={{ backgroundColor: '#2563eb', color: 'white', padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
          {fetching ? 'Fetching...' : 'Fetch Latest Circulars'}
        </button>
      </div>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>RBI, SEBI, IRDAI, PMLA regulatory updates</p>

      <input
        type="text"
        placeholder="Search circulars by title or regulator..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ width: '100%', padding: '10px 16px', borderRadius: '8px', border: '1px solid #d1d5db', marginBottom: '24px', fontSize: '14px', boxSizing: 'border-box' }}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px', backgroundColor: 'white', borderRadius: '8px' }}>
          <p style={{ color: '#6b7280' }}>Loading circulars...</p>
        </div>
      ) : error ? (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '16px', borderRadius: '8px', color: '#dc2626' }}>{error}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filtered.length === 0 ? (
            <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '8px', textAlign: 'center', color: '#6b7280' }}>
              No circulars found. Click "Fetch Latest Circulars" to load them.
            </div>
          ) : (
            filtered.map((c, idx) => (
              <div key={idx} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #2563eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={{ fontWeight: '600', color: '#1f2937', fontSize: '16px', flex: 1, marginRight: '16px' }}>{c.title}</h3>
                  <span style={{ ...regulatorColor(c.regulator), padding: '2px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: '700', whiteSpace: 'nowrap' }}>
                    {c.regulator}
                  </span>
                </div>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '12px' }}>{c.summary}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                    {c.published_date ? new Date(c.published_date).toLocaleDateString('en-IN') : 'Date N/A'}
                  </span>
                  {c.url && c.url !== '#' && (
                    <a href={c.url} target="_blank" rel="noreferrer"
                      style={{ color: '#2563eb', fontSize: '13px', fontWeight: '500', textDecoration: 'none' }}>
                      Read Full Circular ?
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CircularLibrary;
