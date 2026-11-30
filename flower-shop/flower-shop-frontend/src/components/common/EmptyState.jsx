export function EmptyState({ title, body, action }) {
  return (
    <div className="border border-dashed border-line bg-card px-6 py-14 text-center">
      <h2 className="font-serif text-3xl">{title}</h2>
      {body && <p className="mx-auto mt-3 max-w-md text-ink/75">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function Alert({ children, tone = 'error' }) {
  const toneClass = tone === 'error' ? 'border-spine text-spine' : 'border-forest bg-moss text-forest'
  return (
    <p role="alert" className={`border bg-card px-3 py-2 text-sm ${toneClass}`}>
      {children}
    </p>
  )
}
