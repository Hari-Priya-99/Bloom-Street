import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getAllProducts } from '../../services/allapi.js'
import { apiOk } from '../../services/apiResult.js'

export function SearchSuggest({ id }) {
  const navigate = useNavigate()
  const box = useRef(null)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState([])
  const term = q.trim()
  const visible = term.length < 2 ? [] : results

  useEffect(() => {
    if (term.length < 2) return undefined
    let cancel = false
    const timer = setTimeout(() => {
      getAllProducts({ q: term, pageSize: 6 }).then((response) => {
        if (!cancel && apiOk(response)) setResults(response.data.data || [])
      })
    }, 200)
    return () => {
      cancel = true
      clearTimeout(timer)
    }
  }, [term])

  useEffect(() => {
    function onPointer(event) {
      if (box.current && !box.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [])

  function submit(event) {
    event.preventDefault()
    const term = q.trim()
    setOpen(false)
    if (term) navigate(`/shop?q=${encodeURIComponent(term)}`)
  }

  return (
    <form ref={box} role="search" onSubmit={submit} className="relative">
      <label className="sr-only" htmlFor={id}>
        Search flowers
      </label>
      <input
        id={id}
        className="field"
        value={q}
        placeholder="Search bouquets, plants, hampers"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onChange={(event) => {
          setQ(event.target.value)
          setOpen(event.target.value.trim().length >= 2)
        }}
        onFocus={() => visible.length && setOpen(true)}
      />
      {open && visible.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute z-30 mt-1 max-h-80 w-full overflow-auto border border-line bg-card">
          {visible.map((product) => (
            <li key={product.productId}>
              <Link to={product.href} className="block px-3 py-2 text-ink hover:bg-moss" onClick={() => setOpen(false)}>
                <span className="block font-semibold">{product.name}</span>
                <span className="block text-sm text-ink/70">{product.categoryName}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}
