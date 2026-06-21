import { useEffect } from "react"
import { collection, getDocs } from "firebase/firestore"
import { db } from "./firebase"

export default function Users() {

  useEffect(() => {
    async function test() {
      const snap = await getDocs(collection(db, "user"))
      console.log("Users:", snap.docs.length)
    }

    test()
  }, [])

  return (
    <div>
      <h2>IndiaMART Admin Panel</h2>
    </div>
  )
}