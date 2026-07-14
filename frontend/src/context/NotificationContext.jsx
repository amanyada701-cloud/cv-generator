import { createContext, useContext, useMemo, useState } from 'react'
import NotificationToast from '../components/NotificationToast'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])

  const showNotification = (message, type = 'success') => {
    const id = Date.now().toString()
    setNotifications((prev) => [...prev, { id, message, type }])
    window.setTimeout(() => {
      setNotifications((prev) => prev.filter((notification) => notification.id !== id))
    }, 5000)
  }

  const value = useMemo(() => ({ showNotification }), [])

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationToast notifications={notifications} />
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationContext)
}
