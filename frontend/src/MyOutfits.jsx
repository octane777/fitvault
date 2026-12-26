import { useState } from 'react'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export default function MyOutfits() {
  const [list, setList] = useState(null)
  const [error, setError] = useState(false)

  async function toggle() {
    if (list) return setList(null)
    setError(false)
    try {
      const res = await fetch(`${API}/outfits/mine`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      if (!res.ok) throw new Error(res.status)
      setList(await res.json())
    } catch {
      setError(true)
    }
  }

  return (
    <span className="mr-3">
      <button className="underline" onClick={toggle}>My outfits</button>
      {error && <span className="block text-stamp">Couldn't load. Log in again or retry.</span>}
      {list?.length === 0 && <span className="block">No saved outfits yet. Share one to save it.</span>}
      {list?.map((o) => (
        <a key={o.slug} className="block underline" href={`/?outfit=${o.slug}`}>
          {o.title}, {new Date(o.created_at).toLocaleString('en-IN')}
        </a>
      ))}
    </span>
  )
}
