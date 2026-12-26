import { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export default function MyOutfits() {
  const [state, setState] = useState({})

  useEffect(() => {
    fetch(`${API}/outfits/mine`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 401 ? 'Log in to see saved outfits.' : "Couldn't load outfits.")
        return res.json()
      })
      .then((list) => setState({ list }))
      .catch((err) => setState({ error: err.message }))
  }, [])

  if (state.error) return <p>{state.error}</p>
  if (!state.list) return <p>Loading.</p>
  if (state.list.length === 0) return <p>No saved outfits yet. Share one while logged in.</p>
  return (
    <ul className="grid gap-3 md:grid-cols-3">
      {state.list.map((o) => (
        <li key={o.slug}>
          <a className="block rounded-lg border border-zinc-200 bg-white p-4" href={`/?outfit=${o.slug}`}>
            <span className="block font-medium">{o.title}</span>
            <span className="text-sm text-zinc-500">{new Date(o.created_at).toLocaleString('en-IN')}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
