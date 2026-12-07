import React from 'react'

/** A molar outline drawn to match lucide-react's 24px line icons. */
export const TOOTH_PATH =
  'M7 3C4.8 3 3 4.8 3 7.2c0 2.3.8 3.8 1.5 5.4.7 1.6 1 3.4 1.3 5.4.3 2 1 3 2 3s1.5-.9 1.8-2.5l.6-3c.2-1 .8-1.5 1.8-1.5s1.6.5 1.8 1.5l.6 3c.3 1.6.8 2.5 1.8 2.5s1.7-1 2-3c.3-2 .6-3.8 1.3-5.4.7-1.6 1.5-3.1 1.5-5.4C21 4.8 19.2 3 17 3c-1.5 0-2.6.6-3.5 1.1-.6.3-1 .4-1.5.4s-.9-.1-1.5-.4C9.6 3.6 8.5 3 7 3z'

export function ToothIcon({ size = 24, strokeWidth = 2, className, ...rest }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={['lucide', className].filter(Boolean).join(' ')}
      aria-hidden="true"
      {...rest}
    >
      <path d={TOOTH_PATH} />
    </svg>
  )
}
