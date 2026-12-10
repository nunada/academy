import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { useI18n } from '../i18n'
import { formatTyped, parseTyped, typedDigits, valueFor, type RangeSpec } from '../lib/rangevalue'

type Change = { target: { value: string } }

/** The box shows a date or a clock time instead of a number. */
export interface NativeBox {
  type: 'date' | 'time'
  get: (v: number) => string
  /** The slider value for the typed text, or null while it is incomplete or out of range. */
  set: (text: string) => number | null
}

/** The box edits its own number, finer than what the slider can reach. */
export interface OwnBox {
  value: number
  min: number
  max: number
  step: number
  set: (v: number) => void
}

interface RangeProps {
  min: number
  max: number
  step?: number
  value: number
  onChange: (e: Change) => void
  'aria-label'?: string
  'aria-valuetext'?: string
  style?: CSSProperties
  /** The number printed for slider value v, when that is not v itself. */
  at?: (v: number) => number
  free?: boolean
  typeStep?: number
  box?: OwnBox
  native?: NativeBox
  /** The unit printed after the box; '°' also lets the box read multiples of π. */
  suffix?: string
}

/** Every slider on the site: the slider itself and a box to type the value into. */
export function Range({ min, max, step = 1, value, onChange, style, at, free, typeStep, box, native, suffix, ...aria }: RangeProps) {
  const { tc, lang } = useI18n()
  const sep = lang === 'id' ? ',' : '.'
  const [draft, setDraft] = useState<string | null>(null)
  const spec: RangeSpec = box ? { min: box.min, max: box.max, step: box.step } : { min, max, step, at, free, typeStep }
  const shownFor = (v: number): number => (!box && at ? at(v) : v)
  const emit = (v: number) => (box ? box.set(v) : onChange({ target: { value: String(v) } }))
  const name = aria['aria-label'] ?? tc({ en: 'the slider', id: 'penggeser' })
  const label = `${tc({ en: 'Type a value for', id: 'Ketik nilai untuk' })} ${name}`

  const type = (text: string) => {
    setDraft(text)
    const n = parseTyped(text, suffix === '°')
    if (n === null) return
    // apply while typing only when the typed number is exactly reachable
    const v = valueFor(n, spec)
    if (Math.abs(shownFor(v) - n) < 1e-9) emit(v)
  }

  const commit = () => {
    if (draft === null) return
    const n = parseTyped(draft, suffix === '°')
    if (n !== null) emit(valueFor(n, spec))
    setDraft(null)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commit()
    else if (e.key === 'Escape') setDraft(null)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const dir = e.key === 'ArrowUp' ? 1 : -1
      const from = box ? box.value : value
      const by = box ? box.step : step
      emit(Math.min(spec.max, Math.max(spec.min, Number((from + dir * by).toFixed(10)))))
      setDraft(null)
    }
  }

  return (
    <span className="rangebox" style={style}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={onChange} {...aria} />
      {native ? (
        <input
          type={native.type}
          className="rangetext rangenative"
          value={draft ?? native.get(value)}
          aria-label={label}
          onChange={(e) => {
            setDraft(e.target.value)
            const v = native.set(e.target.value)
            if (v !== null) emit(v)
          }}
          onBlur={() => setDraft(null)}
        />
      ) : (
        <input
          type="text"
          className="rangetext"
          inputMode={spec.min < 0 || suffix === '°' ? 'text' : 'decimal'}
          autoComplete="off"
          value={draft ?? formatTyped(box ? box.value : shownFor(value), typedDigits(spec), sep)}
          aria-label={label}
          onChange={(e) => type(e.target.value)}
          onBlur={commit}
          onKeyDown={onKeyDown}
        />
      )}
      {suffix && <span aria-hidden="true">{suffix}</span>}
    </span>
  )
}
