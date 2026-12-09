import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@bruceblay/materia-ui/styles.css'
import './index.css'
import App from './App.jsx'
import { SoundRoot } from './ui/SoundRoot'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SoundRoot>
      <App />
    </SoundRoot>
  </StrictMode>,
)
