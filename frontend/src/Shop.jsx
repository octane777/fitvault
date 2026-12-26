import { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'
const CATEGORIES = ['top', 'bottom', 'outerwear', 'footwear', 'accessory']
const FITS = ['wide_leg', 'baggy', 'boxy', 'oversized', 'regular']
const label = (v) => v.replace('_', ' ').replace(/^./, (c) => c.toUpperCase())
const control = 'rounded-md border border-zinc-300 bg-white px-3 py-2'

export default function Shop({ outfit, onToggle, rupees }) {
  const [filters, setFilters] = useState({ category: '', fit: '', max_price: '', page: 1 })
  const [result, setResult] = useState({})
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== '')).toString()

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API}/items?${query}`, { signal: controller.signal })
      .then((res) => { if (!res.ok) throw new Error(res.status); return res.json() })
      .then((data) => setResult({ query, data }))
      .catch((err) => { if (err.name !== 'AbortError') setResult({ query, failed: true }) })
    return () => controller.abort()
  }, [query])

  const set = (name, value) => setFilters({ ...filters, page: 1, [name]: value })
  const { data, failed } = result
  const select = (name, title, options) => (
    <select aria-label={title} className={control} value={filters[name]} onChange={(e) => set(name, e.target.value)}>
      <option value="">{title}: all</option>
      {options.map((o) => <option key={o} value={o}>{label(o)}</option>)}
    </select>
  )

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        {select('category', 'Category', CATEGORIES)}
        {select('fit', 'Fit', FITS)}
        <input className={control} inputMode="numeric" aria-label="Maximum price" placeholder="Max price"
          value={filters.max_price} onChange={(e) => set('max_price', e.target.value.replace(/\D/g, '').slice(0, 6))} />
      </div>
      {result.query !== query ? <p>Loading. The first load can take a minute.</p>
        : failed ? <p>Couldn't load items. Refresh to try again.</p>
        : data.items.length === 0 ? <p>Nothing matches. Clear a filter.</p>
        : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {data.items.map((item) => (
              <li key={item.id} className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white">
                <a href={item.product_url} target="_blank" rel="noreferrer" className="flex-1">
                  <img src={item.image_url} alt={item.title} className="aspect-3/4 w-full object-cover" />
                  <div className="px-3 pt-3">
                    <h2 className="font-medium leading-tight">{item.title}</h2>
                    <p className="text-sm text-zinc-500">{label(item.fit)}</p>
                    <p className="mt-1 font-extrabold">{rupees.format(item.price_paise / 100)}</p>
                  </div>
                </a>
                <button className="m-3 rounded-md bg-zinc-900 py-2 text-sm text-white" onClick={() => onToggle(item)}>
                  {outfit.some((p) => p.item.id === item.id) ? 'Remove from outfit' : 'Add to outfit'}
                </button>
              </li>
            ))}
          </ul>
        )}
      {data && data.total > data.page_size && (
        <div className="mt-8 flex gap-3">
          <button className={control} disabled={filters.page === 1}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</button>
          <button className={control} disabled={filters.page * data.page_size >= data.total}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</button>
        </div>
      )}
    </>
  )
}
