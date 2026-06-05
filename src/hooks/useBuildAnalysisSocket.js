import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { getStoredAuth } from '../utils/auth'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000'

export function useBuildAnalysisSocket(keyPrefix, onBuildAnalysisCreated) {
  useEffect(() => {
    const auth = getStoredAuth()
    const email = auth?.user?.email || auth?.email
    const token = auth?.token

    if (!token || !email || !keyPrefix) return undefined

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
    socket.on('build-analysis-created', onBuildAnalysisCreated)

    return () => {
      socket.off('connect', registerSocket)
      socket.off('build-analysis-created', onBuildAnalysisCreated)
      socket.disconnect()
    }
  }, [keyPrefix, onBuildAnalysisCreated])
}
