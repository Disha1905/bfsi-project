import React, { useState, useEffect } from 'react';
import { getToken } from '../utils/api';

export default function DocumentUpload() {
  const [file,          setFile]         = useState(null);
  const [uploading,     setUploading]    = useState(false);
  const [result,        setResult]       = useState(null);
  const [error,         setError]        = useState('');
  const [docList,       setDocList]      = useState([]);
  const [totalChunks,   setTotalChunks]  = useState(0);
  const [dragOver,      setDragOver]     = useState(false);

  useEffect(function() { fetchDocs(); }, []);

  function fetchDocs() {
    fetch('http://localhost:8000/api/v1/upload/list', {
      headers: { 'Authorization': 'Bearer ' + getToken() }
    })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        setDocList(data.documents  || []);
        setTotalChunks(data.total_chunks || 0);
      })
      .catch(function() {});
  }

  function handleFileChange(e) {
    setFile(e.target.files[0]);
    setResult(null);
    setError('');
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    var dropped = e.dataTransfer.files[0];
    if (dropped) { setFile(dropped); setResult(null); setError(''); }
  }

  async function handleUpload() {
    if (!file) { setError('Please select a file first.'); return; }
    setUploading(true);
    setError('');
    setResult(null);
    var formData = new FormData();
    formData.append('file', file);
    try {
      var res = await fetch('http://localhost:8000/api/v1/upload', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + getToken() },
        body: formData,
      });
      var data = await res.json();
      if (!res.ok) { setError(data.detail || 'Upload failed'); }
      else { setResult(data); setFile(null); fetchDocs(); }
    } catch(e) { setError('Network error — is FastAPI running?'); }
    finally { setUploading(false); }
  }

  var S = {
    page:    { padding: '24px', fontFamily: 'Arial, sans-serif', color: '#f8fafc', maxWidth: '800px' },
    h1:      { fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' },
    sub:     { color: '#94a3b8', fontSize: '14px', marginBottom: '24px' },
    card:    { background: '#111827', border: '1px solid #060913', borderRadius: '12px', padding: '24px', marginBottom: '20px' },
    drop:    { border: '2px dashed ' + (dragOver ? '#6366f1' : '#060913'), borderRadius: '10px', padding: '40px', textAlign: 'center', cursor: 'pointer', background: dragOver ? '#f0f0ff' : '#060913', transition: 'all 0.2s' },
    btn:     { background: '#6366f1', color: '#f8fafc', border: 'none', borderRadius: '8px', padding: '12px 28px', cursor: uploading ? 'not-allowed' : 'pointer', fontSize: '15px', fontWeight: '600', marginTop: '16px', opacity: uploading ? 0.7 : 1 },
    success: { background: '#111827', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '16px', color: '#166534' },
    errorB:  { background: '#111827', border: '1px solid #060913', borderRadius: '8px', padding: '16px', color: '#991b1b' },
    tag:     { background: '#ede9fe', color: '#5b21b6', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', display: 'inline-block', margin: '4px' },
    stat:    { display: 'inline-block', background: '#060913', border: '1px solid #060913', borderRadius: '8px', padding: '12px 20px', marginRight: '12px', textAlign: 'center' },
  };

  return (
    <div style={S.page}>
      <div style={S.h1}>Document Upload</div>
      <div style={S.sub}>Upload PDFs, text files, or markdown files to expand the AI knowledge base for Chat Q&A</div>

      {/* STATS */}
      <div style={{ marginBottom: '20px' }}>
        <div style={S.stat}>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#6366f1' }}>{docList.length}</div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>Documents Indexed</div>
        </div>
        <div style={S.stat}>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#10b981' }}>{totalChunks}</div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>Text Chunks in FAISS</div>
        </div>
      </div>

      {/* UPLOAD CARD */}
      <div style={S.card}>
        <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '16px' }}>Upload New Document</div>

        <div
          style={S.drop}
          onDragOver={function(e) { e.preventDefault(); setDragOver(true); }}
          onDragLeave={function()  { setDragOver(false); }}
          onDrop={handleDrop}
          onClick={function() { document.getElementById('fileInput').click(); }}
        >
          <div style={{ fontSize: '36px', marginBottom: '8px' }}>📂</div>
          {file
            ? <div style={{ fontWeight: '600', color: '#6366f1' }}>{file.name} ({(file.size/1024).toFixed(1)} KB)</div>
            : <div>
                <div style={{ fontWeight: '600', marginBottom: '4px' }}>Drag and drop a file here</div>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>or click to browse — supports .txt .pdf .md .csv</div>
              </div>
          }
        </div>

        <input id="fileInput" type="file" accept=".txt,.pdf,.md,.csv" onChange={handleFileChange} style={{ display: 'none' }} />

        {file && (
          <button style={S.btn} onClick={handleUpload} disabled={uploading}>
            {uploading ? 'Uploading and Indexing...' : 'Upload and Index Document'}
          </button>
        )}

        {uploading && (
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#6366f1' }}>
            Extracting text, generating embeddings, writing to FAISS... this may take 10-30 seconds.
          </div>
        )}

        {result && (
          <div style={{ ...S.success, marginTop: '16px' }}>
            <strong>Success!</strong> {result.filename} uploaded and indexed.
            <br/>Chunks added to FAISS: <strong>{result.chunks_added}</strong>
            <br/>You can now ask questions about this document in Chat Q&A.
          </div>
        )}

        {error && (
          <div style={{ ...S.errorB, marginTop: '16px' }}>
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>

      {/* INDEXED DOCUMENTS */}
      <div style={S.card}>
        <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '12px' }}>Indexed Documents</div>
        {docList.length === 0
          ? <div style={{ color: '#94a3b8', fontSize: '14px' }}>No documents indexed yet. Upload one above to get started.</div>
          : <div>{docList.map(function(d) { return <span key={d} style={S.tag}>{d}</span>; })}</div>
        }
      </div>
    </div>
  );
}
