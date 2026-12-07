import React, { useId } from 'react'

/* ------------------------------------------------------------------
   Monthly rhythm: a smooth curve through the last Ethiopian months.
   Monotone smoothing, so the line never dips below zero or invents a
   peak between two months. Dots and labels are HTML so they stay round
   at any width.
------------------------------------------------------------------- */
function monotonePath(pts) {
  const n = pts.length
  if (n < 2) return ''
  const dx = [], dy = [], m = []
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1].x - pts[i].x; dy[i] = pts[i + 1].y - pts[i].y; m[i] = dy[i] / dx[i] }
  const t = [m[0]]
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2
  t[n - 1] = m[n - 2]
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue }
    const a = t[i] / m[i], b = t[i + 1] / m[i], h = a * a + b * b
    if (h > 9) { const k = 3 / Math.sqrt(h); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i] }
  }
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C ${pts[i].x + h} ${pts[i].y + t[i] * h} ${pts[i + 1].x - h} ${pts[i + 1].y - t[i + 1] * h} ${pts[i + 1].x} ${pts[i + 1].y}`
  }
  return d
}

export function RhythmCurve({ points, currentKey = '', format = (v) => v, unit = '', onSelect }) {
  const W = 1000, H = 220, top = 30, bottom = 16
  const max = Math.max(1, ...points.map((p) => p.value))
  const step = points.length > 1 ? W / (points.length - 1) : W
  const pts = points.map((p, i) => ({ ...p, x: i * step, y: top + (1 - p.value / max) * (H - top - bottom) }))
  const line = monotonePath(pts)
  const area = line && `${line} L ${W} ${H} L 0 ${H} Z`
  return (
    <div className="rhythm-curve">
      <div className="rhythm-plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="rhythm-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--blue)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--blue)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => <line key={g} className="rhythm-grid" x1="0" x2={W} y1={top + g * (H - top - bottom)} y2={top + g * (H - top - bottom)} />)}
          <path className="rhythm-area" d={area} fill="url(#rhythm-fill)" />
          <path className="rhythm-line" d={line} pathLength="1" />
        </svg>
        {pts.map((p, i) => (
          <button
            type="button"
            key={p.key}
            className={'rhythm-point' + (p.key === currentKey ? ' current' : '') + (!p.value ? ' zero' : '')}
            style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, animationDelay: `${0.35 + i * 0.05}s` }}
            onClick={() => onSelect?.(p)}
            aria-label={`${p.label} ${p.year}: ${format(p.value)}${unit ? ' ' + unit : ''}`}
          >
            <span className="rhythm-value">{format(p.value)}</span>
            <i />
          </button>
        ))}
      </div>
      <div className="rhythm-labels" aria-hidden="true">
        {points.map((p) => <span key={p.key} className={p.key === currentKey ? 'current' : ''}>{p.label}</span>)}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Clinic pulse waveform (the original Hakim Log graphic, unchanged)
------------------------------------------------------------------- */
export function PulseWave() {
  const gid = `${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-wave`
  const d = 'M 0 54 H 24 L 32 54 L 40 26 L 48 74 L 57 46 L 64 54 H 96 L 104 54 L 112 34 L 120 66 L 129 48 L 136 54 H 170 L 178 54 L 186 24 L 194 70 L 203 44 L 210 54 H 246 L 254 54 L 262 36 L 270 62 L 279 48 L 286 54 H 340'
  return (
    <svg viewBox="0 0 340 90" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#00a9db" stopOpacity="0.1" />
          <stop offset="45%" stopColor="#1d8bff" />
          <stop offset="100%" stopColor="#00e5ff" />
        </linearGradient>
      </defs>
      <path d={d} stroke={`url(#${gid})`} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="wave-main" />
      <path d={d} stroke={`url(#${gid})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.22" className="wave-glow" />
    </svg>
  )
}
