import { useState, useEffect } from "react"
import Dashboard from "./pages/Dashboard"
import Users from "./pages/Users"
import "./App.css"

function App() {
  const [currentPage, setCurrentPage] = useState("dashboard")

  useEffect(() => {
    // Listen for service worker updates
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[PWA] Service Worker updated, reloading...')
        window.location.reload()
      })

      // Check for updates periodically
      const interval = setInterval(async () => {
        try {
          const registration = await navigator.serviceWorker.getRegistration()
          if (registration) {
            registration.update()
          }
        } catch (error) {
          console.error('[PWA] Error checking for updates:', error)
        }
      }, 60000) // Check every minute

      return () => clearInterval(interval)
    }
  }, [])

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-header">
          <h1>IndiaMART Admin Panel</h1>
        </div>
        <div className="nav-links">
          <button
            className={`nav-link ${currentPage === "dashboard" ? "active" : ""}`}
            onClick={() => setCurrentPage("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={`nav-link ${currentPage === "users" ? "active" : ""}`}
            onClick={() => setCurrentPage("users")}
          >
            Users
          </button>
        </div>
      </nav>

      <main className="main-content">
        {currentPage === "dashboard" && <Dashboard />}
        {currentPage === "users" && <Users />}
      </main>
    </div>
  )
}

export default App
