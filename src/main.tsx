import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { RedeDeSeguranca } from './componentes/RedeDeSeguranca.tsx'
import { guardarNoAparelho } from './lib/semInternet.ts'

guardarNoAparelho()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RedeDeSeguranca>
      <App />
    </RedeDeSeguranca>
  </StrictMode>,
)
