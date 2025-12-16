import { StrictMode } from 'react'
import { BrowserRouter } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import './index.css'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
