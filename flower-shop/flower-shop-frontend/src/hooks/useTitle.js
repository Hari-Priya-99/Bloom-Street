import { useEffect } from 'react'

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Bloom Street` : 'Bloom Street'
  }, [title])
}
