import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SoundProvider } from '@bruceblay/materia-ui'
import '@bruceblay/materia-ui/styles.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SoundProvider defaultEnabled>
      <App />
    </SoundProvider>
  </StrictMode>,
)
