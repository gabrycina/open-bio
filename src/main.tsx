import { createRoot } from 'react-dom/client'
import '@fontsource-variable/mona-sans/standard.css'
import { App } from './App'
import './styles.css'

createRoot(document.getElementById('app')!).render(<App />)

// see .tabbing in styles.css
addEventListener('keydown', (e) => {
  if (e.key === 'Tab') document.documentElement.classList.add('tabbing')
})
addEventListener('pointerdown', () => document.documentElement.classList.remove('tabbing'))
