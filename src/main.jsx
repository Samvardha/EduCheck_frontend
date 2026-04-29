import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './bones/registry'
import App from './App.jsx'
import { ThemeProvider } from './contexts/ThemeContext'
import { RecordingProvider } from './contexts/RecordingContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <RecordingProvider>
        <App />
      </RecordingProvider>
    </ThemeProvider>
  </StrictMode>,
)
