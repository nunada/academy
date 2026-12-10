/**
 * The arithmetic behind the text box that sits beside every slider.
 *
 * A slider's own value is often not the number printed above it: an index into a
 * list of coefficients, a fraction of a range, an exponent. The box always takes
 * and shows the printed number, and `valueFor` finds the slider value that gives it.
 */

export interface RangeSpec {
  min: number
  max: number
  step: number
  /** The number shown for slider value v, when that is not v itself. */
  at?: (v: number) => number
  /** The slider value may lie between the steps (a continuous quantity). */
  free?: boolean
  /** A finer grid for typed values than the slider's own steps. */
  typeStep?: number
}

/** Decimal places needed to write x. */
export function decimalsOf(x: number): number {
  for (let d = 0; d < 12; d++) {
    if (Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7) return d
  }
  return 12
}

/** A step such as (b − a) / 400 is only a drawing resolution, so any value between the ends is as good. */
export function isContinuous(spec: RangeSpec): boolean {
  return spec.free ?? (!spec.at && decimalsOf(spec.step) > 4)
}

const tidy = (x: number): number => Number(x.toFixed(10))

/**
 * Read what was typed: a comma or a point for decimals, an optional trailing
 * unit sign, and, for angles in degrees, multiples of π such as "3π/4".
 */
export function parseTyped(text: string, degrees = false): number | null {
  const s = text.replace(/\s+/g, '').replace(/−/g, '-').replace(/[°%]$/, '').replace(',', '.').toLowerCase()
  if (degrees) {
    const m = /^(-?)(\d*\.?\d*)\*?(?:π|pi)(?:\/(\d+))?$/.exec(s)
    if (m) {
      const k = m[2] === '' ? 1 : Number(m[2])
      const den = m[3] ? Number(m[3]) : 1
      if (!Number.isFinite(k) || den === 0) return null
      return tidy(((m[1] ? -1 : 1) * k * 180) / den)
    }
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s)) return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

/** The slider value whose printed number is `typed`, or the nearest the slider allows. */
export function valueFor(typed: number, spec: RangeSpec): number {
  const { min, max, step, at } = spec
  const free = isContinuous(spec)
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  if (!at) {
    const grid = spec.typeStep ?? (free ? 0 : step)
    const v = clamp(typed)
    if (!(grid > 0)) return v
    const snapped = tidy(min + Math.round((v - min) / grid) * grid)
    return snapped > max ? tidy(snapped - grid) : snapped
  }
  const count = Math.floor((max - min) / step + 1e-9)
  const values: number[] = []
  for (let k = 0; k <= count; k++) values.push(tidy(min + k * step))
  if (max - values[values.length - 1] > 1e-9) values.push(max)
  let best = 0
  let gap = Infinity
  values.forEach((v, i) => {
    const d = Math.abs(at(v) - typed)
    if (d < gap) {
      gap = d
      best = i
    }
  })
  if (!free || gap < 1e-9) return values[best]
  for (const other of [values[best - 1], values[best + 1]]) {
    if (other === undefined) continue
    let a = values[best]
    let b = other
    const side = Math.sign(at(a) - typed)
    if (side === Math.sign(at(b) - typed)) continue
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2
      const fm = at(m) - typed
      if (Math.abs(fm) < 1e-12) return m
      if (Math.sign(fm) === side) a = m
      else b = m
    }
    return b
  }
  return values[best]
}

/** How many decimal places the box shows. */
export function typedDigits(spec: RangeSpec): number {
  if (spec.at || isContinuous(spec)) return 4
  return Math.min(4, decimalsOf(spec.typeStep ?? spec.step))
}

export function formatTyped(n: number, digits: number, sep: string): string {
  if (!Number.isFinite(n)) return ''
  const text = n !== 0 && Math.abs(n) < 10 ** -digits ? n.toPrecision(3) : String(Number(n.toFixed(digits)) || 0)
  return text.replace('.', sep)
}

/** Hours since midnight as the hh:mm a time box takes. */
export function timeText(hours: number): string {
  const m = Math.min(1439, Math.max(0, Math.round(hours * 60)))
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** The hours typed as hh:mm, or null while incomplete or outside [min, max]. */
export function timeHours(text: string, min = 0, max = 24): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(text)
  if (!m) return null
  const hours = Number(m[1]) + Number(m[2]) / 60
  return hours >= min && hours <= max ? hours : null
}
