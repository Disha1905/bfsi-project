import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name: '', email: '', organization_name: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await axios.post('http://localhost:8000/api/v1/auth/register', {
        name:              form.name,
        email:             form.email,
        organization_name: form.organization_name,
        password:          form.password,
      });
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      if (typeof detail === 'string') {
        setError(detail);
      } else if (Array.isArray(detail)) {
        setError(detail.map(d => d.msg).join(', '));
      } else {
        setError('Registration failed. Please try again.');
      }
    }
    setLoading(false);
  };

  const page = { minHeight: '100vh', background: 'linear-gradient(135deg, #060913 0%, #060913 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Segoe UI, sans-serif', padding: '24px' };
  const box  = { background: '#111827', borderRadius: '20px', padding: '48px 40px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' };
  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #060913', fontSize: '14px', outline: 'none', boxSizing: 'border-box', fontFamily: 'Segoe UI, sans-serif', color: '#f8fafc', marginTop: '6px' };
  const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#f8fafc', display: 'block' };
  const btnStyle   = { width: '100%', padding: '14px', borderRadius: '12px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: loading ? '#94a3b8' : '#060913', color: '#f8fafc', fontWeight: '700', fontSize: '15px', marginTop: '8px' };

  return (
    <div style={page}>
      <div style={box}>

        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏦</div>
          <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#f8fafc', margin: '0 0 6px 0' }}>BFSI Compliance</h1>
          <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>Create your account</p>
        </div>

        {error && (
          <div style={{ background: '#111827', border: '1px solid #fca5a5', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: '#dc2626' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: '#111827', border: '1px solid #86efac', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: '#16a34a', fontWeight: '600' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

          <div>
            <label style={labelStyle}>Full Name</label>
            <input
              name="name"
              type="text"
              placeholder="Disha Sharma"
              value={form.name}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="disha@example.com"
              value={form.email}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Organization Name</label>
            <input
              name="organization_name"
              type="text"
              placeholder="HDFC Bank"
              value={form.organization_name}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Min 8 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={8}
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        <p style={{ textAlign: 'center', fontSize: '13px', color: '#94a3b8', marginTop: '24px', marginBottom: 0 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#f8fafc', fontWeight: '700', textDecoration: 'none' }}>
            Sign in here
          </Link>
        </p>

      </div>
    </div>
  );
}
