import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import SharedOutfit from './SharedOutfit.jsx'

const slug = new URLSearchParams(window.location.search).get('outfit')

createRoot(document.getElementById('root')).render(
  <StrictMode>{slug ? <SharedOutfit slug={slug} /> : <App />}</StrictMode>,
)
