import { useState } from 'react'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export default function ShareButton({ outfit }) {
  const [status, setStatus] = useState({})
  const body = JSON.stringify({
    items: outfit.map((p) => ({ item_id: p.item.id, x: p.x, y: p.y })),
  })
  const current = status.body === body ? status : {} // hide links to older versions

  async function share() {
    setStatus({ body, saving: true })
    try {
      const res = await fetch(`${API}/outfits`, {
        method: 'POST', body, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      if (!res.ok) throw new Error(res.status)
      const { slug } = await res.json()
      const url = `${window.location.origin}/?outfit=${slug}`
      setStatus({ body, url })
      navigator.clipboard?.writeText(url).catch(() => {}) // link is shown anyway
    } catch {
      setStatus({ body, failed: true })
    }
  }

  return (
    <>
      <button className="rounded border border-zinc-300 rounded-md bg-denim px-3 py-2 text-tag disabled:opacity-50"
        disabled={outfit.length === 0 || current.saving} onClick={share}>
        {current.saving ? 'Saving' : 'Share outfit'}
      </button>
      {current.url && <a className="underline" href={current.url} target="_blank" rel="noreferrer">{current.url}</a>}
      {current.failed && <span className="text-stamp">Couldn't share. Try again.</span>}
    </>
  )
}
