import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import Climb from './Climb'
import '../registerGameWorker'

const missing = !/^\/climb\/?$/.test(location.pathname) && navigator.onLine
if (!missing) document.title = 'Jakarta Climb — Erdafa Andikri'

createRoot(document.getElementById('root')!).render(
  <StrictMode><Climb missing={missing} /></StrictMode>,
)
