function useLightText(hex) {
  const value = Number.parseInt(String(hex).replace('#', ''), 16)
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255
  return (red * 299 + green * 587 + blue * 114) / 1000 < 150
}

function Motif({ motif, accent }) {
  if (motif === 'stem') {
    return (
      <g fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round">
        <path d="M120 250 V70" />
        <path d="M120 150 C70 130 70 80 120 70" />
        <path d="M120 180 C170 150 175 100 140 80" />
      </g>
    )
  }
  if (motif === 'wreath') {
    return <circle cx="120" cy="120" r="58" fill="none" stroke={accent} strokeWidth="10" />
  }
  if (motif === 'spray') {
    return (
      <g fill={accent}>
        <circle cx="70" cy="90" r="16" />
        <circle cx="120" cy="70" r="22" />
        <circle cx="168" cy="98" r="14" />
        <circle cx="104" cy="120" r="12" />
      </g>
    )
  }
  if (motif === 'arch') {
    return <path d="M40 210 V120 Q120 20 200 120 V210" fill="none" stroke={accent} strokeWidth="10" />
  }
  return (
    <g fill={accent}>
      <circle cx="120" cy="108" r="28" />
      <circle cx="86" cy="128" r="16" />
      <circle cx="154" cy="128" r="16" />
      <circle cx="100" cy="78" r="14" />
      <circle cx="142" cy="80" r="14" />
    </g>
  )
}

export function Arrangement({ product, className = '' }) {
  const art = product.art || { bg: '#1E4D3A', accent: '#F3C1C8', motif: 'petals' }
  const ink = useLightText(art.bg) ? '#F7F3EC' : '#1C1915'
  const label = product.kind === 'decoration' ? 'Function' : product.categoryName || 'Flowers'
  return (
    <svg viewBox="0 0 240 300" className={`h-auto w-full ${className}`} role="img" aria-label={product.name}>
      <rect width="240" height="300" fill={art.bg} />
      <Motif motif={art.motif} accent={art.accent} />
      <text x="20" y="248" fill={ink} fontFamily="Source Sans 3, sans-serif" fontSize="13" opacity="0.8">
        {label}
      </text>
      <text x="20" y="274" fill={ink} fontFamily="Fraunces, serif" fontSize="18">
        {String(product.name || '').slice(0, 22)}
      </text>
    </svg>
  )
}
