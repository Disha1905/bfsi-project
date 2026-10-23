import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loginAPI } from '../api/auth'

export default function Login() {
  const navigate  = useNavigate()
  const { login } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await loginAPI(
        formData.email,
        formData.password
      )
      login(data.user, data.access_token)
      navigate('/')
    } catch (err) {
      setError('Invalid email or password!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f0f4f8',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '400px'
      }}>

        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '30px'
        }}>
          <div style={{
            fontSize: '48px',
            marginBottom: '12px'
          }}>
            🏦
          </div>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#1e40af',
            margin: 0
          }}>
            BFSI Compliance
          </h1>
          <p style={{
            color: '#6b7280',
            marginTop: '8px',
            fontSize: '14px'
          }}>
            Intelligence Platform
          </p>
          <p style={{
            color: '#9ca3af',
            marginTop: '4px',
            fontSize: '13px'
          }}>
            Sign in to your account
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            ❌ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>

          {/* Email Field */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontWeight: '500',
              color: '#374151',
              fontSize: '14px'
            }}>
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@company.com"
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border 0.2s'
              }}
              onFocus={e =>
                e.target.style.border = '1px solid #1e40af'
              }
              onBlur={e =>
                e.target.style.border = '1px solid #d1d5db'
              }
            />
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontWeight: '500',
              color: '#374151',
              fontSize: '14px'
            }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border 0.2s'
              }}
              onFocus={e =>
                e.target.style.border = '1px solid #1e40af'
              }
              onBlur={e =>
                e.target.style.border = '1px solid #d1d5db'
              }
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '13px',
              backgroundColor: loading
                ? '#93c5fd'
                : '#1e40af',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading
                ? 'not-allowed'
                : 'pointer',
              transition: 'background 0.2s'
            }}
          >
            {loading
              ? '⏳ Signing in...'
              : '🔐 Sign In'
            }
          </button>

        </form>

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          margin: '20px 0'
        }}>
          <div style={{
            flex: 1,
            height: '1px',
            backgroundColor: '#e5e7eb'
          }} />
          <span style={{
            fontSize: '12px',
            color: '#9ca3af'
          }}>
            OR
          </span>
          <div style={{
            flex: 1,
            height: '1px',
            backgroundColor: '#e5e7eb'
          }} />
        </div>

        {/* Register Link */}
        <p style={{
          textAlign: 'center',
          fontSize: '14px',
          color: '#6b7280',
          margin: 0
        }}>
          Don't have an account?{' '}
          <Link
            to="/register"
            style={{
              color: '#1e40af',
              fontWeight: '600',
              textDecoration: 'none'
            }}
          >
            Register here →
          </Link>
        </p>

        {/* Demo Credentials */}
        <div style={{
          marginTop: '20px',
          padding: '12px',
          backgroundColor: '#f0f9ff',
          borderRadius: '8px',
          border: '1px solid #bae6fd'
        }}>
          <p style={{
            fontSize: '12px',
            color: '#0369a1',
            fontWeight: '600',
            margin: '0 0 6px 0'
          }}>
            🧪 Demo Credentials:
          </p>
          <p style={{
            fontSize: '12px',
            color: '#0369a1',
            margin: '2px 0'
          }}>
            Email: disha2@test.com
          </p>
          <p style={{
            fontSize: '12px',
            color: '#0369a1',
            margin: '2px 0'
          }}>
            Password: Test@1234
          </p>
        </div>

      </div>
    </div>
  )
}