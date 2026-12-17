/** "1:30" -> 90 ; "1:02:30" -> 3750 ; "45" -> 45 ; "12,5" -> 12.5 */
export function parseClock(input: string): number | null {
  const t = input.trim().replace(',', '.')
  if (!t) return null
  const parts = t.split(':')
  if (parts.some((p) => p === '' || isNaN(Number(p)))) return null
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0)
}

export function formatClock(sec: number | null | undefined): string {
  if (sec == null) return ''
  const neg = sec < 0
  let s = Math.abs(sec)
  const h = Math.floor(s / 3600)
  s -= h * 3600
  const m = Math.floor(s / 60)
  s -= m * 60
  const ss = Number.isInteger(s) ? String(s).padStart(2, '0') : s.toFixed(1).padStart(4, '0')
  const out = h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
  return neg ? '-' + out : out
}

export function parseNum(input: string): number | null {
  const t = input.trim().replace(',', '.')
  if (!t) return null
  const n = Number(t)
  return isNaN(n) ? null : n
}

export function fmtNum(n: number | null | undefined, digits = 1): string {
  if (n == null) return ''
  return n.toLocaleString('fr-FR', { maximumFractionDigits: digits })
}

export function todayISO(): string {
  const d = new Date()
  return toISO(d)
}

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Lundi de la semaine contenant la date. */
export function weekStart(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = (r.getDay() + 6) % 7
  r.setDate(r.getDate() - day)
  return r
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export function fmtDate(s: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return fromISO(s).toLocaleDateString('fr-FR', opts)
}
