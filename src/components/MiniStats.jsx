// Ringkasan ringkas. Item: { label, value } — nilai boleh berupa node React.
export default function MiniStats({ label, items = [], className = '' }) {
  return (
    <div className={`mini-stats ${className}`.trim()} aria-label={label}>
      {items.map((item) => (
        <div className="mini-stat" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value ?? '—'}</strong>
        </div>
      ))}
    </div>
  )
}
