import { useEffect, useState } from 'react'
import Account from './Account.jsx'
import OutfitBoard, { toggle } from './OutfitBoard.jsx'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'
const CATEGORIES = ['top', 'bottom', 'outerwear', 'footwear', 'accessory']
const FITS = ['wide_leg', 'baggy', 'boxy', 'oversized', 'regular']
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
})
const label = (v) => v.replace('_', ' ').replace(/^./, (c) => c.toUpperCase())
const control = 'rounded border-2 border-denim bg-tag px-3 py-2'

function Select({ name, value, options, onChange }) {
  return (
    <select aria-label={name} className={control} value={value}
      onChange={(e) => onChange(e.target.value)}>
      <option value="">{name}: all</option>
      {options.map((o) => <option key={o} value={o}>{label(o)}</option>)}
    </select>
  )
}

export default function App() {
  const [filters, setFilters] = useState({ category: '', fit: '', max_price: '', page: 1 })
  const [result, setResult] = useState({})
  const [attempt, setAttempt] = useState(0)
  const [budget, setBudget] = useState('')
  const [outfit, setOutfit] = useState(() => {
    try { return JSON.parse(localStorage.getItem('outfit')) ?? [] } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('outfit', JSON.stringify(outfit)) } catch { /* storage blocked */ }
  }, [outfit])

  const query = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => v !== ''),
  ).toString()
  const key = `${query}#${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API}/items?${query}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(res.status)
        return res.json()
      })
      .then((data) => setResult({ key, data }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ key, failed: true })
      })
    return () => controller.abort() // drop stale responses
  }, [query, key])

  const set = (name) => (value) => setFilters({ ...filters, page: 1, [name]: value })
  const loading = result.key !== key
  const { data, failed } = result

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Account />
      <h1 className="text-5xl font-extrabold">FitVault</h1>
      <p className="mt-1 mb-6">Loose fits from indie and thrift racks.</p>

      <div className="lg:grid lg:grid-cols-[22rem_1fr] lg:items-start lg:gap-8">
<aside><OutfitBoard outfit={outfit} setOutfit={setOutfit} budget={budget} setBudget={setBudget} rupees={rupees} /></aside>
<div>

      <div className="mb-6 flex flex-wrap gap-3">
        <Select name="Category" value={filters.category} options={CATEGORIES} onChange={set('category')} />
        <Select name="Fit" value={filters.fit} options={FITS} onChange={set('fit')} />
        <input className={control} inputMode="numeric" aria-label="Maximum price in rupees"
          placeholder="Max price in rupees" value={filters.max_price}
          onChange={(e) => set('max_price')(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      </div>

      {loading ? <p>Loading the rack. The first load can take a moment.</p>
        : failed ? (
          <p>Couldn't load items. Check that the backend is running, then{' '}
            <button className="underline" onClick={() => setAttempt(attempt + 1)}>try again</button>.</p>
        ) : data.items.length === 0 ? <p>Nothing matches. Raise the price or clear a filter.</p>
        : (
          <>
            <ul className="grid grid-cols-2 gap-5 md:grid-cols-3">
              {data.items.map((item) => (
                <li key={item.id}>
                  <a href={item.product_url} target="_blank" rel="noreferrer">
                    <img src={item.image_url} alt={item.title} className="aspect-3/4 w-full object-cover" />
                    <div className="relative -mt-4 mx-3 -rotate-2 bg-tag border-2 border-denim p-3 pl-7">
                      <span className="absolute left-2 top-1/2 size-2.5 rounded-full border-2 border-denim bg-concrete" />
                      <p className="text-xl font-extrabold text-stamp">{rupees.format(item.price_paise / 100)}</p>
                      <h2 className="font-medium leading-tight">{item.title}</h2>
                      <p className="text-sm">{label(item.fit)}</p>
                    </div>
                  </a>
                  <button className={`${control} mt-2 w-full`} onClick={() => setOutfit(toggle(outfit, item))}>
                    {outfit.some((p) => p.item.id === item.id) ? 'Remove from outfit' : 'Add to outfit'}
                  </button>
                </li>
              ))}
            </ul>
            {data.total > data.page_size && (
              <nav className="mt-8 flex gap-3">
                <button className={control} disabled={data.page === 1}
                  onClick={() => setFilters({ ...filters, page: data.page - 1 })}>Previous</button>
                <button className={control} disabled={data.page * data.page_size >= data.total}
                  onClick={() => setFilters({ ...filters, page: data.page + 1 })}>Next</button>
              </nav>
            )}
          </>
        )}
    </div></div>
    </main>
  )
}
