export function Rating({ value = 0, count }) {
  return (
    <p className="flex items-center gap-1 text-amber" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const icon = value >= star ? 'bi-star-fill' : value >= star - 0.5 ? 'bi-star-half' : 'bi-star'
        return <i key={star} className={`bi ${icon} text-sm`} aria-hidden="true" />
      })}
      {count != null && <span className="ml-1 text-xs text-ink/60">({count})</span>}
    </p>
  )
}
