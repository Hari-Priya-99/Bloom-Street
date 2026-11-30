import { useEffect, useState } from 'react'

export function useLive(read) {
  const [value, setValue] = useState(() => read())

  useEffect(() => {
    function refresh() {
      setValue(read())
    }
    window.addEventListener('bloom-shop', refresh)
    return () => window.removeEventListener('bloom-shop', refresh)
  }, [read])

  return value
}
