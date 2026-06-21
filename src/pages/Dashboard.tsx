import { useEffect, useState } from "react"
import { collection, getDocs } from "firebase/firestore"
import { db } from "../firebase"
import "../styles/Dashboard.css"

interface UserData {
  email: string
  premiumStatus?: boolean
  disabled?: boolean
  lastActive?: number
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    onlineUsers: 0,
    offlineUsers: 0,
    premiumUsers: 0,
    disabledUsers: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const snap = await getDocs(collection(db, "user"))
        const users = snap.docs.map((doc) => doc.data() as UserData)

        const now = Date.now()
        let online = 0
        let premium = 0
        let disabled = 0

        users.forEach((user) => {
          if (user.premiumStatus) premium++
          if (user.disabled) disabled++
          if (user.lastActive && now - user.lastActive < 2 * 60 * 1000) online++
        })

        setStats({
          totalUsers: users.length,
          onlineUsers: online,
          offlineUsers: users.length - online,
          premiumUsers: premium,
          disabledUsers: disabled,
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) return <div className="dashboard-container"><p>Loading...</p></div>

  return (
    <div className="dashboard-container">
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-number">{stats.totalUsers}</p>
        </div>
        <div className="stat-card online">
          <h3>Online Users</h3>
          <p className="stat-number">{stats.onlineUsers}</p>
        </div>
        <div className="stat-card offline">
          <h3>Offline Users</h3>
          <p className="stat-number">{stats.offlineUsers}</p>
        </div>
        <div className="stat-card premium">
          <h3>Premium Users</h3>
          <p className="stat-number">{stats.premiumUsers}</p>
        </div>
        <div className="stat-card disabled">
          <h3>Disabled Users</h3>
          <p className="stat-number">{stats.disabledUsers}</p>
        </div>
      </div>
    </div>
  )
}
