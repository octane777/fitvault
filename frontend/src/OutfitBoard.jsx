import ShareButton from './ShareButton.jsx'

const START = {
  outerwear: [10, 5], top: [45, 0], bottom: [45, 100],
  footwear: [80, 100], accessory: [85, 20],
}
const clamp = (n) => Math.min(100, Math.max(0, n))

export function toggle(outfit, item) {
  if (outfit.some((p) => p.item.id === item.id)) {
    return outfit.filter((p) => p.item.id !== item.id)
  }
  const [x, y] = START[item.category]
  return [...outfit.filter((p) => p.item.category !== item.category), { item, x, y }]
}

export default function OutfitBoard({ outfit, setOutfit, budget, setBudget, rupees }) {
  // Add in integer paise, convert to rupees only for display
  const total = outfit.reduce((sum, p) => sum + p.item.price_paise, 0)
  const left = Number(budget) * 100 - total
  const move = (id, x, y) => setOutfit((current) => current.map((p) =>
    p.item.id === id ? { ...p, x: clamp(x), y: clamp(y) } : p))

  function drag(e, id) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const board = e.currentTarget.parentElement.getBoundingClientRect()
    const { offsetWidth: w, offsetHeight: h } = e.currentTarget
    move(id, ((e.clientX - board.left - w / 2) / (board.width - w)) * 100,
      ((e.clientY - board.top - h / 2) / (board.height - h)) * 100)
  }

  function nudge(e, p) {
    const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]
    if (!step) return
    e.preventDefault()
    move(p.item.id, p.x + step[0], p.y + step[1])
  }

  return (
    <section className="mb-8">
      <div className="relative h-96 border-2 border-dashed border-denim bg-tag">
        {outfit.length === 0 && <p className="p-4">Add a piece below to start an outfit.</p>}
        {outfit.map((p) => (
          <button key={p.item.id} aria-label={`Move ${p.item.title}`}
            className="absolute h-32 w-24 cursor-grab touch-none border-2 border-denim bg-concrete"
            style={{ left: `calc((100% - 6rem) * ${p.x / 100})`, top: `calc((100% - 8rem) * ${p.y / 100})` }}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => drag(e, p.item.id)}
            onKeyDown={(e) => nudge(e, p)}>
            <img src={p.item.image_url} alt="" draggable={false} className="h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-tag text-xs">{p.item.title}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4">
        <p className="text-2xl font-extrabold">Total {rupees.format(total / 100)}</p>
        <ShareButton outfit={outfit} />
        <input className="rounded border-2 border-denim bg-tag px-3 py-2" inputMode="numeric"
          aria-label="Budget in rupees" placeholder="Your budget" value={budget}
          onChange={(e) => setBudget(e.target.value.replace(/\D/g, '').slice(0, 6))} />
        {budget && (
          <p className={left < 0 ? 'font-extrabold text-stamp' : ''}>
            {rupees.format(Math.abs(left) / 100)} {left < 0 ? 'over budget' : 'left'}
          </p>
        )}
      </div>

      <ul className="mt-2 flex flex-wrap gap-3 text-sm">
        {outfit.map((p) => (
          <li key={p.item.id}>
            {p.item.title}{' '}
            <button className="underline" onClick={() => setOutfit(toggle(outfit, p.item))}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
