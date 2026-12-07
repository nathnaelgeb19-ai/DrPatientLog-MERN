import React from 'react'

/* ------------------------------------------------------------------
   Settled ring: recent visits split into fully paid and still owing
   (Apple Watch-style ring).
------------------------------------------------------------------- */
export function SettledRing({ settled = 0, partial = 0, children }) {
  const size = 200
  const c = size / 2
  const r = 78
  const stroke = 18
  const circ = 2 * Math.PI * r
  const total = settled + partial
  const gap = settled && partial ? 4 : 0
  const arcs = total
    ? [
        { key: 'settled', n: settled, tone: 'green' },
        { key: 'partial', n: partial, tone: 'orange' },
      ].filter((a) => a.n > 0)
    : []
  let offset = 0
  const drawn = arcs.map((a) => {
    const len = (a.n / total) * circ
    const arc = { ...a, start: offset, len: Math.max(0, len - gap) }
    offset += len
    return arc
  })

  return (
    <div className="cap-ring">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${settled} settled and ${partial} partly paid of ${total} recent visits`}>
        <circle className="cap-track" cx={c} cy={c} r={r} strokeWidth={stroke} />
        {drawn.map((a, i) => (
          <circle
            key={a.key}
            className={`cap-seg tone-${a.tone}`}
            cx={c}
            cy={c}
            r={r}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${a.len} ${circ}`}
            strokeDashoffset={-a.start}
            transform={`rotate(-90 ${c} ${c})`}
            style={{ '--len': `${a.len}px`, '--circ': `${circ}px`, animationDelay: `${0.15 + i * 0.12}s` }}
          />
        ))}
      </svg>
      <div className="cap-center">{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Monthly bars: visits per Ethiopian month. Bars cannot invent
   peaks or dips between months the way a smoothed line does.
------------------------------------------------------------------- */
export function MonthBars({ points, currentKey = '', onSelect }) {
  const max = Math.max(1, ...points.map((p) => p.value))
  return (
    <div className="week-bars">
      <div className="week-bars-plot">
        {points.map((p, i) => {
          const pct = p.value ? Math.max(5, (p.value / max) * 100) : 0
          const cls = ['week-bar-col', p.key === currentKey && 'today', !p.value && 'empty'].filter(Boolean).join(' ')
          const interactive = onSelect ? {
            tabIndex: 0,
            role: 'button',
            onClick: () => onSelect(p),
            onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p) } },
          } : {}
          return (
            <div key={p.key} className={cls} aria-label={`${p.label} ${p.year}: ${p.value} visits`} {...interactive}>
              <span className="week-tip">{p.value} visit{p.value === 1 ? '' : 's'}</span>
              <div className="week-bar" style={{ height: `${pct}%`, animationDelay: `${0.1 + i * 0.06}s` }} />
            </div>
          )
        })}
      </div>
      <div className="week-bars-labels" aria-hidden="true">
        {points.map((p) => (
          <span key={p.key} className={p.key === currentKey ? 'today' : ''}>{p.label}</span>
        ))}
      </div>
    </div>
  )
}
