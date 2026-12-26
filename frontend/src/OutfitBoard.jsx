import OutfitLook from './OutfitLook.jsx'
import ShareButton from './ShareButton.jsx'
import Stylist from './Stylist.jsx'

const START = {
  outerwear: [10, 5], top: [45, 0], bottom: [45, 100],
  footwear: [80, 100], accessory: [85, 20],
}

export function toggle(outfit, item) {
  if (outfit.some((p) => p.item.id === item.id)) {
    return outfit.filter((p) => p.item.id !== item.id)
  }
  const [x, y] = START[item.category]
  return [...outfit.filter((p) => p.item.category !== item.category), { item, x, y }]
}

export default function OutfitBoard({ outfit, setOutfit, budget, setBudget, rupees }) {
  const total = outfit.reduce((sum, p) => sum + p.item.price_paise, 0)
  const left = Number(budget) * 100 - total

  return (
    <section className="mb-8">
      <Stylist budget={budget} onPick={(items) => setOutfit(items.reduce(toggle, []))} />
      <input className="mb-3 w-full rounded border border-zinc-300 rounded-md bg-tag px-3 py-2" inputMode="numeric"
        aria-label="Budget in rupees" placeholder="Your budget in rupees" value={budget}
        onChange={(e) => setBudget(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      <OutfitLook items={outfit.map((p) => p.item)} onRemove={(item) => setOutfit(toggle(outfit, item))} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <p className="text-2xl font-extrabold">Total {rupees.format(total / 100)}</p>
        {budget && (
          <p className={left < 0 ? 'font-extrabold text-stamp' : ''}>
            {rupees.format(Math.abs(left) / 100)} {left < 0 ? 'over budget' : 'left'}
          </p>
        )}
        <ShareButton outfit={outfit} />
      </div>
    </section>
  )
}
