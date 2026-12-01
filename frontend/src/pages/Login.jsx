import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Backend uses OAuth2PasswordRequestForm — must send form data with field named "username"
      const params = new URLSearchParams();
      params.append('username', email);
      params.append('password', password);

      const res = await axios.post(
        'http://localhost:8000/api/v1/auth/login',
        params,
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      const token = res.data.access_token;

      // AuthContext.login() takes TWO args: (userObject, tokenString)
      login({ email: email }, token);

      localStorage.setItem('userEmail', email);
      navigate('/');
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);
      setError('Invalid email or password. Try disha2@test.com / Test@1234');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('disha2@test.com');
    setPassword('Test@1234');
    setError('');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg,#060913 0%,#1e3a5f 50%,#060913 100%)',
      fontFamily: 'Segoe UI, sans-serif'
    }}>
      <div style={{ width: '100%', maxWidth: '420px', padding: '0 20px' }}>

        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🏦</div>
          <h1 style={{ color: '#38bdf8', fontSize: '22px', fontWeight: '700', margin: '0 0 4px 0' }}>
            BFSI Compliance
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Intelligence Platform</p>
        </div>

        <div style={{
          backgroundColor: '#162032', borderRadius: '16px', padding: '36px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.4)'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#f8fafc', marginBottom: '24px', textAlign: 'center' }}>
            Sign in to your account
          </h2>

          {error && (
            <div style={{ backgroundColor: '#162032', border: '1px solid #060913', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px', color: '#dc2626', fontSize: '14px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#f8fafc', marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="disha2@test.com"
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #060913',
                  borderRadius: '8px', fontSize: '14px', color: '#f8fafc',
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#f8fafc', marginBottom: '6px' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #060913',
                  borderRadius: '8px', fontSize: '14px', color: '#f8fafc',
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '12px',
                backgroundColor: loading ? '#93c5fd' : '#1d4ed8',
                color: 'white', border: 'none', borderRadius: '8px', fontSize: '15px',
                fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <a href="/register" style={{ color: '#2563eb', fontSize: '13px', textDecoration: 'none' }}>
              Don't have an account? Register here
            </a>
          </div>
        </div>

        <div style={{
          marginTop: '20px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '10px',
          padding: '16px', border: '1px solid rgba(255,255,255,0.15)'
        }}>
          <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 8px 0', fontWeight: '600', textTransform: 'uppercase' }}>
            Demo Credentials
          </p>
          <p style={{ color: '#f8fafc', fontSize: '13px', margin: '0 0 4px 0' }}>Email: disha2@test.com</p>
          <p style={{ color: '#f8fafc', fontSize: '13px', margin: '0 0 12px 0' }}>Password: Test@1234</p>
          <button onClick={fillDemo} style={{
            width: '100%', padding: '8px', backgroundColor: 'rgba(56,189,248,0.15)',
            color: '#38bdf8', border: '1px solid rgba(56,189,248,0.3)',
            borderRadius: '6px', fontSize: '13px', cursor: 'pointer', fontWeight: '500'
          }}>
            Fill Demo Credentials
          </button>
        </div>

      </div>
    </div>
  );
}
