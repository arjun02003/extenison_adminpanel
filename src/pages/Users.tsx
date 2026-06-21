import { useEffect, useState } from "react"
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  Timestamp,
} from "firebase/firestore"
import { db } from "../firebase"
import "../styles/Users.css"

interface UserData {
  id: string
  email: string
  displayName?: string
  premiumStatus?: boolean
  disabled?: boolean
  deviceCount?: number
  currentDeviceId?: string
  lastLogin?: number | Timestamp
  lastActive?: number | Timestamp
}

export default function Users() {
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const snap = await getDocs(collection(db, "user"))
      const usersList: UserData[] = snap.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<UserData, "id">),
      }))
      setUsers(usersList)
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoading(false)
    }
  }

  const isOnline = (user: UserData): boolean => {
    if (!user.lastActive) return false
    const lastActiveTime =
      user.lastActive instanceof Timestamp
        ? user.lastActive.toMillis()
        : user.lastActive
    return Date.now() - lastActiveTime < 2 * 60 * 1000
  }

  const formatDate = (timestamp?: number | Timestamp): string => {
    if (!timestamp) return "N/A"
    const ms =
      timestamp instanceof Timestamp ? timestamp.toMillis() : timestamp
    return new Date(ms).toLocaleString()
  }

  const handleDisableUser = async (userId: string) => {
    try {
      setActionLoading(userId)
      const userRef = doc(db, "user", userId)
      await updateDoc(userRef, { disabled: true })
      setUsers(
        users.map((u) => (u.id === userId ? { ...u, disabled: true } : u))
      )
    } catch (error) {
      console.error("Error disabling user:", error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleEnableUser = async (userId: string) => {
    try {
      setActionLoading(userId)
      const userRef = doc(db, "user", userId)
      await updateDoc(userRef, { disabled: false })
      setUsers(
        users.map((u) => (u.id === userId ? { ...u, disabled: false } : u))
      )
    } catch (error) {
      console.error("Error enabling user:", error)
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) return <div className="users-container"><p>Loading users...</p></div>

  return (
    <div className="users-container">
      <h1>Users</h1>
      <div className="table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Display Name</th>
              <th>Premium</th>
              <th>Disabled</th>
              <th>Device Count</th>
              <th>Current Device</th>
              <th>Last Login</th>
              <th>Last Active</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>{user.displayName || "-"}</td>
                <td>{user.premiumStatus ? "✓" : "✗"}</td>
                <td>{user.disabled ? "✓" : "✗"}</td>
                <td>{user.deviceCount || 0}</td>
                <td>{user.currentDeviceId ? user.currentDeviceId.slice(0, 8) : "-"}</td>
                <td>{formatDate(user.lastLogin)}</td>
                <td>{formatDate(user.lastActive)}</td>
                <td>
                  <span className={`status ${isOnline(user) ? "online" : "offline"}`}>
                    {isOnline(user) ? "🟢 Online" : "🔴 Offline"}
                  </span>
                </td>
                <td className="actions-cell">
                  {user.disabled ? (
                    <button
                      className="btn btn-enable"
                      onClick={() => handleEnableUser(user.id)}
                      disabled={actionLoading === user.id}
                    >
                      {actionLoading === user.id ? "..." : "Enable"}
                    </button>
                  ) : (
                    <button
                      className="btn btn-disable"
                      onClick={() => handleDisableUser(user.id)}
                      disabled={actionLoading === user.id}
                    >
                      {actionLoading === user.id ? "..." : "Disable"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {users.length === 0 && <p className="no-users">No users found</p>}
    </div>
  )
}
