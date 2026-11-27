
import { useState } from 'react'
import './App.css'
import EmployeeDashboard from './EmployeeDashboard'
import AdminDashboard from './AdminDashboard'
import AgentDashboard from './AgentDashboard'
import { API_BASE_URL } from './api'

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)

  const [user, setUser] = useState(() => {
    const savedUser =
      localStorage.getItem('user') ||
      sessionStorage.getItem('user')

    return savedUser ? JSON.parse(savedUser) : null
  })

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Invalid email or password.'
        )
      }

      const loggedInUser = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
      }

      localStorage.removeItem('token')
      localStorage.removeItem('user')
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')

      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('token', data.token)
      storage.setItem('user', JSON.stringify(loggedInUser))

      setUser(loggedInUser)
      setPassword('')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            role: 'EMPLOYEE',
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Registration failed. Please try again.'
        )
      }

      setIsRegistering(false)
      setName('')
      setPassword('')
      setShowPassword(false)
      setSuccess('Account created successfully! Please sign in.')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')

    setUser(null)
    setEmail('')
    setPassword('')
    setError('')
    setSuccess('')
  }

  if (user) {
    if (user.role === 'EMPLOYEE') {
      return <EmployeeDashboard user={user} onLogout={handleLogout} />
    }

    if (user.role === 'ADMIN') {
      return <AdminDashboard user={user} onLogout={handleLogout} />
    }

    if (user.role === 'AGENT') {
      return <AgentDashboard user={user} onLogout={handleLogout} />
    }

    return (
      <main className="login-page">
        <section className="login-card">
          <h1>Unknown user role</h1>
          <button className="login-button" onClick={handleLogout}>
            Sign Out
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="login-page">
      <section className="login-card">

        <div className="brand">
          <div className="brand-icon">S</div>
          <span>SmartDesk</span>
        </div>

        <p className="system-name">
          IT HELPDESK MANAGEMENT SYSTEM
        </p>

        <h1>{isRegistering ? 'Create your account' : 'Welcome back'}</h1>

        <p className="subtitle">
          {isRegistering
            ? 'Join SmartDesk and manage your IT support.'
            : 'Your IT support, simplified.'}
        </p>

        <form onSubmit={isRegistering ? handleRegister : handleLogin}>

          {isRegistering && (
            <>
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </>
          )}

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="password-heading">
            <label htmlFor="password">Password</label>

            <button
              type="button"
              className="text-button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder={isRegistering ? 'Create a password' : 'Enter your password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {!isRegistering && (
            <div className="form-options">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>

              <button
                type="button"
                className="text-button"
                onClick={() =>
                  setError(
                    'Please contact your administrator to reset your password.'
                  )
                }
              >
                Forgot password?
              </button>
            </div>
          )}

          {error && (
            <p className="error-message">{error}</p>
          )}

          {success && (
            <p className="success-message">{success}</p>
          )}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? (isRegistering ? 'Creating account...' : 'Signing in...')
              : (isRegistering ? 'Create Account' : 'Sign In')}
          </button>

        </form>

        <p className="footer-text">
          {isRegistering
            ? 'Your account will be created with Employee access.'
            : 'Secure access to your IT support workspace.'}
        </p>

        <p className="footer-text">
          {isRegistering
            ? 'Already have an account? '
            : "Don't have an account? "}

          <button
            type="button"
            className="text-button"
            onClick={() => {
              setIsRegistering(!isRegistering)
              setError('')
              setSuccess('')
              setPassword('')
              setShowPassword(false)
            }}
          >
            {isRegistering ? 'Sign In' : 'Create an account'}
          </button>
        </p>

      </section>
    </main>
  )
}

export default App
