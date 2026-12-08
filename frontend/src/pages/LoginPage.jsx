import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import './Page.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

function LoginPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const isRegistering = mode === 'register'
  usePageTitle(isRegistering ? 'Create account | SwiftParcel' : 'Sign in | SwiftParcel')

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)

    try {
      const endpoint = isRegistering ? 'register' : 'login'
      const body = isRegistering
        ? { name: form.name, email: form.email, phone: form.phone, password: form.password }
        : { email: form.email, password: form.password }
      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.message || 'Unable to complete your request.')
      }

      if (isRegistering) {
        setMode('login')
        setForm((current) => ({ ...current, password: '' }))
        setNotice('Account created. Sign in with your email and password.')
        return
      }

      const result = payload.data ?? payload
      if (!result.token || !result.customer) {
        throw new Error('The server did not return an account and access token.')
      }
      login({
        customer: result.customer,
        token: result.token,
        role: result.customer?.role,
      })
      navigate('/my-parcels', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to connect to SwiftParcel.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">SwiftParcel customer portal</p>
        <h1>{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
        <p className="page-lead">
          {isRegistering
            ? 'Create an account to book and track your deliveries.'
            : 'Sign in to book a delivery or check a parcel’s progress.'}
        </p>

        {error && <p className="form-message form-message--error" role="alert">{error}</p>}
        {notice && <p className="form-message form-message--success" role="status">{notice}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegistering && (
            <>
              <label>
                Full name
                <input name="name" value={form.name} onChange={updateField} required />
              </label>
              <label>
                Phone
                <input name="phone" type="tel" value={form.phone} onChange={updateField} />
              </label>
            </>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              required
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              value={form.password}
              onChange={updateField}
              minLength={8}
              required
            />
          </label>
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegistering ? 'Already have an account?' : 'New to SwiftParcel?'}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(isRegistering ? 'login' : 'register')
              setError('')
              setNotice('')
            }}
          >
            {isRegistering ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
