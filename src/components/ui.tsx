import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { MAX_HEARTS, formatCountdown } from '../lib/hearts'
import { useI18n } from '../i18n'
import { previewDocument, previewReactDocument } from '../lib/web'
import { Link } from 'react-router-dom'
import { tex } from '../lib/tex'
import { texSpeech } from '../lib/texspeech'
import { articleById } from '../content/articles'
import { articlePath } from '../lib/articleSeo'

/** One formula. MathML is markup, not React elements, so it goes in as HTML —
 *  from `tex()`, which escapes what it emits and only ever sees strings this
 *  repository wrote.
 *
 *  Screen readers do not all read MathML, so the wrapper is a role="math" with
 *  the formula in words as its label (src/lib/texspeech.ts), and the drawn
 *  MathML is hidden from the accessibility tree so the formula is not read twice. */
export function Tex({ src, display = false }: { src: string; display?: boolean }) {
  const { lang } = useI18n()
  const label = useMemo(() => texSpeech(src, lang), [src, lang])
  return (
    <span
      className={display ? 'tex block' : 'tex'}
      role="math"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: tex(src, display).replace('<math ', '<math aria-hidden="true" ') }}
    />
  )
}

/** A displayed equation, or a short stack of them — the working, one line at
 *  a time, centred the way it would be on paper. */
export function TexLines({ lines }: { lines: string[] }) {
  return (
    <div className="texlines">
      {lines.map((l, i) => (
        <Tex src={l} display key={i} />
      ))}
    </div>
  )
}

/** A link to another article, written `[words](article:id)` or
 *  `[words](article:id#section)` in prose. It points at the article's address in
 *  the reader's language, and falls back to the plain words for an unknown id
 *  (the article checker refuses one). */
function ArticleLink({ label, id, hash }: { label: string; id: string; hash?: string }) {
  const { lang } = useI18n()
  const m = articleById(id)
  if (!m) return <span>{label}</span>
  return <Link to={articlePath(lang, m) + (hash ? `#${hash}` : '')}>{label}</Link>
}

/** Minimal inline formatting for lesson prose: `code`, **bold**, $maths$,
 *  $$a displayed equation$$ on a line of its own, `[words](article:id)` links, and `[words](/route)` or
 *  `[words](https://…)` links to a page of this site or of another.
 *  A full markdown dependency would be far more than the content needs. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$|`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(article:[a-z0-9#-]+\)|\[[^\]]+\]\((?:\/[^)\s]*|https?:\/\/[^)\s]+)\))/g)
  return (
    <>
      {parts.map((part, i) => {
        const link = /^\[([^\]]+)\]\(article:([a-z0-9-]+)(?:#([a-z0-9-]+))?\)$/.exec(part)
        if (link) return <ArticleLink label={link[1]} id={link[2]} hash={link[3]} key={i} />
        const plainLink = /^\[([^\]]+)\]\((\/[^)\s]*|https?:\/\/[^)\s]+)\)$/.exec(part)
        if (plainLink) {
          // an address on this site is a route; anything else is another site
          return plainLink[2].startsWith('/') ? (
            <Link to={plainLink[2]} key={i}>
              {plainLink[1]}
            </Link>
          ) : (
            <a href={plainLink[2]} rel="noopener" key={i}>
              {plainLink[1]}
            </a>
          )
        }
        if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
          return <Tex src={part.slice(2, -2)} display key={i} />
        }
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return <Tex src={part.slice(1, -1)} key={i} />
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code className="inline" key={i}>
              {part.slice(1, -1)}
            </code>
          )
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={i}>
              <Rich text={part.slice(2, -2)} />
            </strong>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}

/** Cells of one `| a | b |` row, splitting only on pipes outside `$...$` so an
 *  absolute value like $|x|$ survives inside a cell. */
function tableCells(line: string): string[] {
  const cells: string[] = []
  let cur = ''
  let inMath = false
  for (const ch of line.trim()) {
    if (ch === '$') inMath = !inMath
    if (ch === '|' && !inMath) {
      cells.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  cells.push(cur.trim())
  if (cells[0] === '') cells.shift()
  if (cells[cells.length - 1] === '') cells.pop()
  return cells
}

/** The blocks of lesson prose, each a list of trimmed lines of one kind: paragraph lines, `- ` bullets, `1. ` steps or
 *  `|` table rows. Blank lines split blocks, and so does a change of kind, so a list or a table written right under the
 *  line that introduces it, with no blank line between, is still drawn as a list or a table. An indented line under an
 *  item belongs to that item. */
export function richRuns(text: string): string[][] {
  const kindOf = (l: string) => (l.startsWith('- ') ? 'ul' : /^\d+\.\s/.test(l) ? 'ol' : l.startsWith('|') ? 'table' : 'p')
  const runs: string[][] = []
  for (const block of text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)) {
    let kind = ''
    for (const raw of block.split('\n')) {
      const line = raw.trim()
      // an indented line under a bullet or a step goes on with that item
      if ((kind === 'ul' || kind === 'ol') && /^\s+\S/.test(raw) && kindOf(line) === 'p') {
        const run = runs[runs.length - 1]
        run[run.length - 1] += `\n${line}`
        continue
      }
      const k = kindOf(line)
      if (k === kind) runs[runs.length - 1].push(line)
      else runs.push([line])
      kind = k
    }
  }
  return runs
}

/** Block structure for lesson prose, on top of `Rich`'s inline formatting:
 *  blank lines split paragraphs, a run of `- ` lines is a bullet list, and a
 *  run of `| a | b |` lines is a table (first row the header; a `|---|` divider
 *  row is optional). Plain single-paragraph text renders as one `<p>`, so
 *  existing content is unchanged. */
export function RichBlock({ text }: { text: string }) {
  const blocks = richRuns(text)
  return (
    <>
      {blocks.map((lines, i) => {
        const block = lines.join('\n')
        if (lines.every((l) => l.startsWith('- '))) {
          return (
            <ul className="richlist" key={i}>
              {lines.map((l, j) => (
                <li key={j}>
                  <Rich text={l.slice(2)} />
                </li>
              ))}
            </ul>
          )
        }
        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            // a numbered list broken by a line of its own (a formula under step 1) goes on from its own number
            <ol className="richlist" key={i} start={Number(/^\d+/.exec(lines[0])?.[0] ?? 1)}>
              {lines.map((l, j) => (
                <li key={j}>
                  <Rich text={l.replace(/^\d+\.\s+/, '')} />
                </li>
              ))}
            </ol>
          )
        }
        if (lines.every((l) => l.startsWith('|'))) {
          const rows = lines.filter((l) => !/^\|[\s:|-]+\|?$/.test(l)).map(tableCells)
          const [head, ...body] = rows
          // A column whose every cell starts with the red cross holds the wrong statements of a
          // wrong/right table: the whole column, header included, is drawn in red.
          const wrongCol = (k: number) => body.length > 0 && body.every((r) => r[k]?.startsWith('❌'))
          return (
            <div className="gridwrap" key={i}>
              <table className="rtable">
                <thead>
                  <tr>
                    {head.map((c, j) => (
                      <th key={j} className={wrongCol(j) ? 'wrongcell' : undefined}>
                        <Rich text={c} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k} className={wrongCol(k) ? 'wrongcell' : undefined}>
                          <Rich text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        return (
          <p key={i}>
            <Rich text={block} />
          </p>
        )
      })}
    </>
  )
}

export function Bar({ percent, good = false }: { percent: number; good?: boolean }) {
  return (
    <div className={good ? 'bar good' : 'bar'}>
      <i style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
    </div>
  )
}

export function Hearts({ count, nextIn, infinite = false }: { count: number; nextIn: number | null; infinite?: boolean }) {
  const { t, tc } = useI18n()
  if (infinite) {
    return (
      <span className="hearts" title={tc({ en: 'Unlimited — teacher and admin accounts never lose hearts.', id: 'Tanpa batas — akun guru dan admin tidak pernah kehilangan heart.' })}>
        <span className="h on">❤️♾️</span>
      </span>
    )
  }
  return (
    <span className="hearts" title={nextIn === null ? t('fullHearts') : `${t('nextHeartIn')} ${formatCountdown(nextIn)}`}>
      <span className="hrow">
        {Array.from({ length: MAX_HEARTS }, (_, i) => (
          <span className={i < count ? 'h on' : 'h'} key={i}>
            ❤️
          </span>
        ))}
      </span>
      {/* On a phone the row of hearts and the countdown give way to this short count. */}
      <span className="hn" aria-hidden="true">
        ❤️ {count}
      </span>
      {nextIn !== null && <small className="muted" style={{ marginLeft: 4 }}>{formatCountdown(nextIn)}</small>}
    </span>
  )
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  )
}

export function CodeBlock({ children }: { children: string }) {
  return <pre className="code">{children}</pre>
}

export function Output({ text, error = false }: { text: string; error?: boolean }) {
  return <pre className={error ? 'out err' : 'out'}>{text}</pre>
}

/** Like `Output`, but for a Python run in progress with real interactive
 *  `input()` (see runPythonInteractive in ../lib/python.ts): `text` streams
 *  in as the program prints, and while `onSubmit` is set the program is
 *  paused waiting for one line of input — shown as a plain text box sitting
 *  right at the end of the transcript, exactly where a real terminal's
 *  cursor would be. */
export function Terminal({
  text,
  error = false,
  onSubmit,
}: {
  text: string
  error?: boolean
  onSubmit?: (value: string) => void
}) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const preRef = useRef<HTMLPreElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [onSubmit])

  useEffect(() => {
    const el = preRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [text, onSubmit])

  return (
    <pre className={error ? 'out err' : 'out'} ref={preRef}>
      {text}
      {onSubmit && (
        <input
          ref={inputRef}
          className="term-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            onSubmit(value)
            setValue('')
          }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      )}
    </pre>
  )
}

/** A plain textarea that behaves enough like an editor: Tab indents rather
 *  than moving focus, and Enter keeps the previous line's indentation. */
export function CodeEditor({
  value,
  onChange,
  rows = 12,
  disabled = false,
}: {
  value: string
  onChange: (v: string) => void
  rows?: number
  disabled?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget
    if (e.key === 'Tab') {
      e.preventDefault()
      const { selectionStart: s, selectionEnd: en } = el
      const next = value.slice(0, s) + '    ' + value.slice(en)
      onChange(next)
      requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4))
      return
    }
    if (e.key === 'Enter') {
      const s = el.selectionStart
      const lineStart = value.lastIndexOf('\n', s - 1) + 1
      const line = value.slice(lineStart, s)
      const indent = /^[ \t]*/.exec(line)?.[0] ?? ''
      // A block opener earns one more level, which is most of what Python needs.
      const extra = line.trimEnd().endsWith(':') ? '    ' : ''
      if (!indent && !extra) return
      e.preventDefault()
      const insert = '\n' + indent + extra
      const next = value.slice(0, s) + insert + value.slice(el.selectionEnd)
      onChange(next)
      const pos = s + insert.length
      requestAnimationFrame(() => el.setSelectionRange(pos, pos))
    }
  }

  return (
    <textarea
      ref={ref}
      className="code"
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      rows={rows}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKey}
    />
  )
}

/** Live render of the learner's markup.
 *  Same sandbox as the checker, so what they see is what gets checked. */
export function LivePreview({
  source,
  html,
  js,
  react,
  height = 260,
}: {
  source: string
  /** Fixed markup; `source` is then the stylesheet, or the script when `js`. */
  html?: string
  js?: boolean
  /** `source` is JSX, transpiled in the frame. Implies a script runtime. */
  react?: boolean
  height?: number
}) {
  const { tc } = useI18n()
  const [logs, setLogs] = useState<string[]>([])
  const [failure, setFailure] = useState<string | null>(null)
  // React needs JSX transpiled before the document exists, so the doc is state.
  const [reactDoc, setReactDoc] = useState<string>('')

  // A JavaScript exercise with no markup would otherwise render a blank frame,
  // while everything the learner actually produced went to console.log.
  const nonce = useMemo(() => `p${Math.random().toString(36).slice(2)}`, [])
  const scripted = js === true || react === true
  const consoleOnly = js === true && !react && (html === undefined || html.trim() === '')

  useEffect(() => {
    if (!scripted) return
    function onMessage(event: MessageEvent) {
      const data = event.data as { nunadaLogs?: string; logs?: string[]; error?: string | null }
      if (!data || data.nunadaLogs !== nonce) return
      setLogs(data.logs ?? [])
      setFailure(data.error ?? null)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [scripted, nonce])

  // Each edit reloads the frame, so drop what the previous run said.
  useEffect(() => {
    setLogs([])
    setFailure(null)
  }, [source])

  // Transpiling is async, and a half-typed JSX tag is a syntax error most of the
  // time — so report that in the console strip instead of rebuilding the frame.
  useEffect(() => {
    if (!react) return
    let alive = true
    previewReactDocument(source, html, nonce).then(({ doc, error }) => {
      if (!alive) return
      if (error !== undefined) setFailure(error)
      else setReactDoc(doc ?? '')
    })
    return () => {
      alive = false
    }
  }, [react, source, html, nonce])

  return (
    <>
      <iframe
        className="preview"
        title="preview"
        sandbox="allow-scripts"
        srcDoc={react ? reactDoc : previewDocument(source, html, js, scripted ? nonce : undefined)}
        style={{ height: consoleOnly ? 0 : height, border: consoleOnly ? 'none' : undefined }}
      />
      {scripted && (
        <>
          <div className="io-label" style={{ marginTop: consoleOnly ? 0 : 8 }}>
            console
          </div>
          <Output
            text={
              failure
                ? `${logs.join('\n')}${logs.length ? '\n' : ''}${failure}`
                : logs.length
                  ? logs.join('\n')
                  : tc({ en: '(nothing logged yet)', id: '(belum ada yang ditampilkan)' })
            }
            error={Boolean(failure)}
          />
        </>
      )}
    </>
  )
}

/** A share action for something just earned — a medal, a trophy, a
 *  certificate. There is no public page any of those link to (a certificate
 *  route only renders for its own owner), so this shares a short message
 *  instead of a URL: the native share sheet where the browser has one, and a
 *  clipboard copy everywhere else. */
export function ShareButton({ text }: { text: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text })
      } catch {
        // Cancelling the share sheet is not a failure worth reporting.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access denied — nothing else to fall back to.
    }
  }

  return (
    <button className="btn ghost sm" onClick={(e) => { e.stopPropagation(); void share() }}>
      {copied ? t('shareCopied') : `📤 ${t('share')}`}
    </button>
  )
}

/** One earned medal. Unlike a trophy, there is no locked state to show for a
 *  medal that has never been won — the whole point is that only what was
 *  actually earned appears here at all. `shareText` is left off when the medal
 *  is somebody else's: only its owner has a reason to announce it. */
export function MedalCard({
  icon,
  label,
  detail,
  shareText,
}: {
  icon: string
  label: string
  detail: string
  shareText?: string
}) {
  return (
    <div className="trophy">
      <span className="em">{icon}</span>
      <div>
        <b>{label}</b>
        <div className="small muted">{detail}</div>
        {shareText && (
          <div style={{ marginTop: 6 }}>
            <ShareButton text={shareText} />
          </div>
        )}
      </div>
    </div>
  )
}

export function Modal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}
