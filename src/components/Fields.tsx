import { useEffect, useState } from 'react'
import { formatClock, fmtNum, parseClock, parseNum } from '../lib/format'

/** Champ numérique tolérant la virgule. La valeur est validée à la sortie du champ. */
export function NumField({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: number | null | undefined
  onChange: (v: number | null) => void
  placeholder?: string
  label: string
}) {
  const [text, setText] = useState(value == null ? '' : fmtNum(value, 2).replace(/\s/g, ''))
  useEffect(() => {
    setText(value == null ? '' : fmtNum(value, 2).replace(/\s/g, ''))
  }, [value])
  return (
    <input
      aria-label={label}
      className="num"
      inputMode="decimal"
      placeholder={placeholder}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const v = parseNum(text)
        onChange(v)
        setText(v == null ? '' : fmtNum(v, 2).replace(/\s/g, ''))
      }}
    />
  )
}

/** Champ de temps au format m:ss ou h:mm:ss (un nombre seul est lu en secondes). */
export function ClockField({
  value,
  onChange,
  label,
}: {
  value: number | null | undefined
  onChange: (v: number | null) => void
  label: string
}) {
  const [text, setText] = useState(formatClock(value))
  useEffect(() => {
    setText(formatClock(value))
  }, [value])
  return (
    <input
      aria-label={label}
      className="num"
      inputMode="decimal"
      placeholder="m:ss"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const v = parseClock(text)
        onChange(v)
        setText(formatClock(v))
      }}
    />
  )
}
