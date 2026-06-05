import { useEffect } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000'

function getAuthEmail(auth) {
  return auth?.user?.email || auth?.email || ''
}

export function useRegisterSocket(auth) {
  const email = getAuthEmail(auth)
  const token = auth?.token

  useEffect(() => {
    if (!token || !email) return undefined

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      auth: {
        token,
      },
    })

    const registerSocket = () => {
      socket.emit('register-socket', { email })
    }

    socket.on('connect', registerSocket)

    return () => {
      socket.off('connect', registerSocket)
      socket.disconnect()
    }
  }, [email, token])
}
