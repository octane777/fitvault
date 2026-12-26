import { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
})

export default function SharedOutfit({ slug }) {
  const [state, setState] = useState({})

  useEffect(() => {
    fetch(`${API}/outfits/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'This outfit does not exist.' : '')
        return res.json()
      })
      .then((data) => setState({ data }))
      .catch((err) => setState({ error: err.message || "Couldn't load this outfit. Refresh to try again." }))
  }, [slug])

  const { data, error } = state
  const total = data?.entries.reduce((sum, e) => sum + e.item.price_paise, 0)

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-4 text-4xl font-extrabold">{data?.title ?? 'FitVault'}</h1>
      {error ? <p>{error}</p> : !data ? <p>Loading outfit.</p> : (
        <>
          <div className="relative h-96 border-2 border-dashed border-denim bg-tag">
            {data.entries.map(({ item, x, y }) => (
              <a key={item.id} href={item.product_url} target="_blank" rel="noreferrer"
                className="absolute h-32 w-24 border border-zinc-300 rounded-md bg-concrete"
                style={{ left: `calc((100% - 6rem) * ${x / 100})`, top: `calc((100% - 8rem) * ${y / 100})` }}>
                <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-tag text-xs">{item.title}</span>
              </a>
            ))}
          </div>
          <p className="mt-3 text-2xl font-extrabold">Total {rupees.format(total / 100)}</p>
        </>
      )}
      <a className="mt-4 inline-block underline" href="/">Build your own outfit</a>
    </main>
  )
}
