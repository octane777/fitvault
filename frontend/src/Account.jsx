import { useEffect, useState } from 'react'
import MyOutfits from './MyOutfits.jsx'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'
const box = 'rounded border-2 border-denim bg-tag px-3 py-1'
const errors = {
  401: 'Wrong email or password.', 409: 'Email or username already taken.',
  422: 'Check your email, username (3+ letters or numbers) and password (8+ characters).',
  429: 'Too many tries. Wait a minute.',
}

const post = async (path, body) => {
  const res = await fetch(`${API}/auth/${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(errors[res.status] ?? 'Something went wrong. Try again.')
  return res.json()
}

export default function Account() {
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function loadUser() {
    const token = localStorage.getItem('token')
    if (!token) return
    const res = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setUser(await res.json())
    else if (res.status === 401) localStorage.removeItem('token')
  }

  useEffect(() => { loadUser().catch(() => {}) }, [])

  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    setBusy(true)
    setError('')
    try {
      if (mode === 'register') await post('register', data)
      const { access_token } = await post('login', data)
      localStorage.setItem('token', access_token)
      await loadUser()
      setMode('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function logout() {
    localStorage.removeItem('token')
    setUser(null)
  }

  if (user) {
    return <p className="mb-3 text-right"><MyOutfits /> {user.username} <button className="underline" onClick={logout}>Log out</button></p>
  }

  return (
    <div className="mb-3 text-right">
      <button className="underline" onClick={() => setMode(mode ? '' : 'login')}>{mode ? 'Close' : 'Log in'}</button>
      {mode && (
        <form onSubmit={submit} className="mt-2 flex flex-wrap justify-end gap-2">
          {mode === 'register' && <input className={box} name="username" placeholder="Username" required />}
          <input className={box} name="email" type="email" placeholder="Email" required />
          <input className={box} name="password" type="password" placeholder="Password" minLength={8} required />
          <button className={box} disabled={busy}>{mode === 'login' ? 'Log in' : 'Create account'}</button>
          <button type="button" className="underline" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'New here?' : 'Have an account?'}
          </button>
          {error && <p className="w-full text-stamp">{error}</p>}
        </form>
      )}
    </div>
  )
}
