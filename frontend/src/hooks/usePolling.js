import { useEffect } from 'react'

export function usePolling(callback, interval = 30000) {
  useEffect(() => {
    callback()
    const timer = setInterval(callback, interval)
    return () => clearInterval(timer)
  }, [])
}
