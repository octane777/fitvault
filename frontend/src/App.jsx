import { useEffect, useState } from 'react'
import Account from './Account.jsx'
import MyOutfits from './MyOutfits.jsx'
import OutfitBoard, { toggle } from './OutfitBoard.jsx'
import Sell from './Sell.jsx'
import Shop from './Shop.jsx'

const TABS = { shop: 'Shop', outfit: 'Outfit', saved: 'Saved', sell: 'Sell' }
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const readTab = () => (TABS[window.location.hash.slice(1)] ? window.location.hash.slice(1) : 'shop')

export default function App() {
  const [tab, setTab] = useState(readTab)
  const [budget, setBudget] = useState('')
  const [outfit, setOutfit] = useState(() => {
    try { return JSON.parse(localStorage.getItem('outfit')) ?? [] } catch { return [] }
  })

  useEffect(() => {
    try { localStorage.setItem('outfit', JSON.stringify(outfit)) } catch { /* storage blocked */ }
  }, [outfit])
  useEffect(() => {
    const onHash = () => setTab(readTab())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return (
    <>
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-3 px-4 pt-4">
          <a href="#shop" className="text-2xl font-extrabold">FitVault</a>
          <Account />
        </div>
        <nav className="mx-auto flex max-w-6xl gap-8 px-4">
          {Object.entries(TABS).map(([id, name]) => (
            <a key={id} href={`#${id}`} aria-current={tab === id ? 'page' : undefined}
              className={`border-b-2 py-3 font-medium ${tab === id ? 'border-zinc-900' : 'border-transparent text-zinc-500'}`}>
              {name}{id === 'outfit' && outfit.length > 0 && ` (${outfit.length})`}
            </a>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        {tab === 'shop' && <Shop outfit={outfit} onToggle={(item) => setOutfit(toggle(outfit, item))} rupees={rupees} />}
        {tab === 'outfit' && (
          <div className="mx-auto max-w-xl">
            <OutfitBoard outfit={outfit} setOutfit={setOutfit} budget={budget} setBudget={setBudget} rupees={rupees} />
          </div>
        )}
        {tab === 'saved' && <MyOutfits />}
        {tab === 'sell' && <Sell />}
        <p className="mt-12 text-sm text-zinc-500">Sample catalog with AI-generated images.</p>
      </main>
    </>
  )
}
