import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/globals.css'
import { BrowserCompatibilityWarning } from './components/common/BrowserCompatibilityWarning'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserCompatibilityWarning />
    <App />
  </React.StrictMode>,
)

