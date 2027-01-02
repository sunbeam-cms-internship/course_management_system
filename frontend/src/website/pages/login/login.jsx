import { useState } from 'react'
import { loginRequest, saveUser } from '../../../api/auth'
import './login.css'
import Header from '../../components/header/header'

const year = new Date().getFullYear()

const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    {children}
  </svg>
)

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const user = await loginRequest(email.trim(), password)
      saveUser(user)
      setSuccess(`Login successful. Welcome, ${user.name}!`)
      setPassword('')
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="site"><Header />
    <main className="login">
      <div className="login-card">
        <aside className="login-brand">
          <div className="dots" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 95}%`, top: `${(i * 53) % 95}%`, animationDelay: `-${i}s` }} />
            ))}
          </div>
          <img className="login-logo" src="/favicon.svg" alt="" />
          <h2>CourseFlow</h2>
          <p>Course Management &amp; Staff Workload Tracking System</p>
          <div className="scene" aria-hidden="true">
            {[25, 40, 32, 62, 55, 90].map((h, i) => (
              <span key={i} className="bar" style={{ height: `${h}%`, animationDelay: `${i * 0.25}s` }} />
            ))}
            <div className="float one"><b>Next class</b>Node.js, 10:00 AM</div>
            <div className="float two"><b>Log approved</b>Trainer 1</div>
          </div>
          <ul className="rotator">
            <li>Plan your courses</li>
            <li>Schedule classes easily</li>
            <li>Track every teaching log</li>
          </ul>
        </aside>

        <section className="login-panel">
          <h1>Welcome Back</h1>
          <p className="login-sub">Please sign in to continue.</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email Address</label>
            <div className="field">
              <span>
                <Icon><path d="M3 5h18v2l-9 6-9-6V5Zm0 4.5 9 6 9-6V19H3V9.5Z" /></Icon>
              </span>
              <input id="email" type="email" placeholder="Enter your email" autoComplete="username"
                value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <label htmlFor="password">Password</label>
            <div className="field">
              <span>
                <Icon><path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10h2Zm2 0h6V7a3 3 0 0 0-6 0v3Z" /></Icon>
              </span>
              <input id="password" type="password" placeholder="Enter your password" autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            {error && <p className="login-error" role="alert">{error}</p>}

            {success && <p className="login-success" role="status">{success}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <footer>
            Course Management System<br />
            © {year} All rights reserved.
          </footer>
        </section>
      </div>
    </main></div>
  )
}
