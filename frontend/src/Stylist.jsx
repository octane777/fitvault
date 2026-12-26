import { useState } from 'react'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'
const box = 'rounded border border-zinc-300 rounded-md bg-tag px-3 py-2'

export default function Stylist({ budget, onPick }) {
  const [prompt, setPrompt] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setNote('')
    try {
      const res = await fetch(`${API}/stylist`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, budget: Number(budget) || null }),
      })
      if (res.status === 422) throw new Error('Nothing fits. Try a higher budget.')
      if (!res.ok) throw new Error("Couldn't style that. Try again in a minute.")
      const data = await res.json()
      onPick(data.items)
      setNote(data.reason)
    } catch (err) {
      setNote(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mb-3">
      <div className="flex gap-2">
        <input className={`${box} min-w-0 flex-1`} aria-label="Describe a look" minLength={3} maxLength={200}
          required placeholder="e.g. relaxed streetwear" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <button className="rounded border border-zinc-300 rounded-md bg-denim px-3 py-2 text-tag disabled:opacity-50" disabled={busy}>
          {busy ? 'Styling' : 'Style me'}
        </button>
      </div>
      {note && <p className="mt-2">{note}</p>}
    </form>
  )
}
