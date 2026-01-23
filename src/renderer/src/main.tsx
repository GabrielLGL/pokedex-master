import './assets/theme.scss'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// Main entry point for the React application
// Renders the App component into the DOM root element
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)