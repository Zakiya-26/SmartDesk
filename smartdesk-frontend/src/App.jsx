
import { useState } from 'react'
import './App.css'
import EmployeeDashboard from './EmployeeDashboard'
import AdminDashboard from './AdminDashboard'
function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [user, setUser] = useState(() => {
    const savedUser =
      localStorage.getItem('user') ||
      sessionStorage.getItem('user')

    return savedUser ? JSON.parse(savedUser) : null
  })

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:8080/api/users/login',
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

      // Clear any previous login
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')

      // Save the new login
      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('token', data.token)
      storage.setItem('user', JSON.stringify(loggedInUser))

      setUser(loggedInUser)
      setPassword('')

    } catch (err) {
      setError(
        err.message || 'Unable to connect to the server.'
      )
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
  }

  // Show the correct screen based on the logged-in user's role
  if (user) {
    if (user.role === 'EMPLOYEE') {
      return (
        <EmployeeDashboard
          user={user}
          onLogout={handleLogout}
        />
      )
    }
    if (user.role === 'ADMIN') {
      return (
        <AdminDashboard
          user={user}
          onLogout={handleLogout}
        />
      )
    }

    if (user.role === 'AGENT') {
      return (
        <main className="login-page">
          <section className="login-card">
            <h1>Welcome, {user.name}!</h1>
            <p className="subtitle">
              You are logged in as AGENT.
            </p>
            <p>Your dashboard is coming soon.</p>
            <button
              className="login-button"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </section>
        </main>
      )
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

        <h1>Welcome back</h1>
        <p className="subtitle">
          Your IT support, simplified.
        </p>

        <form onSubmit={handleLogin}>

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
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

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

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

        </form>

        <p className="footer-text">
          Secure access to your IT support workspace.
        </p>

      </section>
    </main>
  )
}

export default App
