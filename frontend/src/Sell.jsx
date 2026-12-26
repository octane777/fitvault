import { useState } from 'react'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'
const box = 'w-full rounded-md border border-zinc-300 bg-white px-3 py-2'
const errors = { 401: 'Log in first.', 409: 'That link was already submitted.', 422: 'Check the fields. Links must start with https://', 429: 'Wait a minute.' }

export default function Sell() {
  const [note, setNote] = useState('')

  async function submit(e) {
    e.preventDefault()
    const form = e.target
    const data = Object.fromEntries(new FormData(form))
    setNote('Sending.')
    try {
      const res = await fetch(`${API}/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ ...data, price: Number(data.price) }),
      })
      if (!res.ok) return setNote(errors[res.status] ?? 'Something went wrong.')
      form.reset()
      setNote('Submitted. It will appear after review.')
    } catch {
      setNote("Couldn't reach the server.")
    }
  }

  const input = (name, placeholder, type = 'text') => (
    <input className={box} name={name} type={type} placeholder={placeholder} aria-label={placeholder} required />
  )
  const select = (name, options) => (
    <select className={box} name={name} aria-label={name}>
      {options.map((o) => <option key={o} value={o}>{o.replace('_', ' ')}</option>)}
    </select>
  )

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-3">
      {input('title', 'Item name')}
      {input('store', 'Store name')}
      {select('category', ['top', 'bottom', 'outerwear', 'footwear', 'accessory'])}
      {select('fit', ['wide_leg', 'baggy', 'boxy', 'oversized', 'regular'])}
      {input('price', 'Price in rupees', 'number')}
      {input('product_url', 'Product link (https)', 'url')}
      {input('image_url', 'Image link (https)', 'url')}
      <label className="flex gap-2 text-sm"><input type="checkbox" required />I have the right to share this photo.</label>
      <button className="w-full rounded-md bg-zinc-900 py-2 text-white">Submit for review</button>
      {note && <p>{note}</p>}
    </form>
  )
}
