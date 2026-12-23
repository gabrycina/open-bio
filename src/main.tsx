import { createRoot } from 'react-dom/client'
import '@fontsource-variable/mona-sans/standard.css'
import { countVisits } from './analytics'
import { App } from './App'
import './styles.css'

createRoot(document.getElementById('app')!).render(<App />)
countVisits()

// see .tabbing in styles.css
addEventListener('keydown', (e) => {
  if (e.key === 'Tab') document.documentElement.classList.add('tabbing')
})
addEventListener('pointerdown', () => document.documentElement.classList.remove('tabbing'))
