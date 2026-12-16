import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import { Bar, Tex } from '../ui'
import { texSpeech } from '../../lib/texspeech'
import { sfx } from '../../lib/sound'
import { isInt, isRecord, readSave, useSnapshotSave } from '../../lib/gamesave'
import { LIVES, TIERS, WORLD, createWorld, fishTex, isDigits, pondFor, starsOf, step, type Fish, type FishSpec, type GameEvent, type Input, type Level, type World } from '../../lib/fishgame'

const L = (en: string, id: string): Loc => ({ en, id })

const LEVELS: { id: Level; name: Loc; blurb: Loc }[] = [
  { id: 0, name: L('Very easy', 'Sangat mudah'), blurb: L('natural numbers up to the thousands', 'bilangan asli sampai ribuan') },
  { id: 1, name: L('Easy', 'Mudah'), blurb: L('fractions, decimals, percents', 'pecahan, desimal, persen') },
  { id: 2, name: L('Medium', 'Sedang'), blurb: L('plus negatives, repeating decimals, powers', 'ditambah negatif, desimal berulang, pangkat') },
  { id: 3, name: L('Hard', 'Sulit'), blurb: L('plus roots, π and e', 'ditambah akar, π, dan e') },
]

interface Best {
  score: number
  stars: number
}
const bestKey = (level: Level) => `nunada.numberfish.best.${level}`
function readBest(level: Level): Best | null {
  try {
    const raw = localStorage.getItem(bestKey(level))
    return raw ? (JSON.parse(raw) as Best) : null
  } catch {
    return null
  }
}
function writeBest(level: Level, b: Best) {
  try {
    localStorage.setItem(bestKey(level), JSON.stringify(b))
  } catch {
    /* a private window: the game works the same without a saved best */
  }
}

/** a phone, held either way: the game then takes the whole screen once it starts */
const COMPACT = '(max-width: 640px), (max-height: 500px)'

const freshSeed = () => Math.floor(Math.random() * 2 ** 31)

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** The pond that was being played when the page went away. The fish and the player are put back as they were (their numbers are found again by name); the dice are new. It comes back paused. */
function resumePond(): { world: World; slow: boolean } | null {
  const d = readSave('number-fish')
  if (!isRecord(d) || !isInt(d.level, 0, 3) || !isNum(d.W) || !isNum(d.H) || d.W < 100 || d.H < 100 || d.W > 5000 || d.H > 5000) return null
  try {
    const slow = d.slow === true
    const w = createWorld(d.level as Level, freshSeed(), slow ? 0.6 : 1, { W: d.W, H: d.H })
    const find = (key: unknown) => [...w.nums, ...w.tiers].find((n) => n.key === key)
    const spec = (v: unknown): FishSpec | null => {
      if (!isRecord(v) || typeof v.k !== 'string') return null
      fishTex(v as unknown as FishSpec, 'en')
      return v as unknown as FishSpec
    }
    const p = d.player
    if (!isRecord(p) || !isInt(p.tier, 0, w.tiers.length - 1) || !isNum(p.x) || !isNum(p.y) || !isNum(p.r) || !isNum(p.safe) || (p.face !== 1 && p.face !== -1)) return null
    const ps = spec(p.spec)
    if (!ps || !Array.isArray(d.fish) || d.fish.length > 40) return null
    const fish: Fish[] = []
    for (const f of d.fish) {
      const n = isRecord(f) ? find(f.numKey) : undefined
      const fs = isRecord(f) ? spec(f.spec) : null
      if (!isRecord(f) || !n || !fs || !isInt(f.id, 0) || !isNum(f.x) || !isNum(f.y) || !isNum(f.vx) || !isNum(f.phase) || !isNum(f.w) || !isNum(f.r) || !['edible', 'danger', 'equal'].includes(String(f.kind))) return null
      fish.push({ id: f.id, num: n, spec: fs, x: f.x, y: f.y, vx: f.vx, phase: f.phase, w: f.w, r: f.r, kind: f.kind as Fish['kind'], bumped: f.bumped === true })
    }
    if (![d.t, d.spawnIn].every(isNum) || !isInt(d.nextId, 1) || !isInt(d.eatenInTier, 0, 10_000) || !isInt(d.need, 1, 10_000) || !isInt(d.eaten, 0, 100_000) || !isInt(d.lives, 1, LIVES) || !isInt(d.lost, 0, 1000) || !isInt(d.score, 0, 10_000_000)) return null
    Object.assign(w, { t: d.t, nextId: d.nextId, spawnIn: d.spawnIn, eatenInTier: d.eatenInTier, need: d.need, eaten: d.eaten, lives: d.lives, lost: d.lost, score: d.score, status: 'play', fish })
    w.player = { x: p.x, y: p.y, r: p.r, face: p.face, tier: p.tier, num: w.tiers[p.tier], spec: ps, safe: p.safe }
    return { world: w, slow }
  } catch {
    return null
  }
}
type Phase = 'ready' | 'play' | 'paused' | 'won' | 'lost'

/** A fish: a pastel body, a tail and an eye, with the number on it. The body is drawn facing right and flipped (the number is not) for a fish swimming left. */
function FishBody({ hue, left }: { hue: number; left: boolean }) {
  return (
    <svg className="fishbody" viewBox="0 0 120 64" preserveAspectRatio="none" aria-hidden="true" style={left ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M8 32 L30 12 Q34 32 30 52 Z" fill={`hsl(${hue} 55% 62%)`} stroke="rgba(20,50,45,.55)" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="68" cy="32" rx="50" ry="26" fill={`hsl(${hue} 70% 82%)`} stroke="rgba(20,50,45,.55)" strokeWidth="2" />
      <circle cx="102" cy="26" r="4.5" fill="#173a33" />
      <circle cx="103.5" cy="24.5" r="1.4" fill="#fff" />
    </svg>
  )
}

export default function NumberFishGame() {
  const { lang, tc } = useI18n()
  const [resume] = useState(resumePond)
  const [level, setLevel] = useState<Level>(resume?.world.level ?? 1)
  const [slow, setSlow] = useState(resume?.slow ?? false)
  const [phase, setPhase] = useState<Phase>(resume ? 'paused' : 'ready')
  const [, setTick] = useState(0)
  const [toast, setToast] = useState<{ a: FishSpec; b: FishSpec; rel: '>' | '<' | '=' } | null>(null)
  const [note, setNote] = useState('')
  const [compact, setCompact] = useState(() => typeof matchMedia === 'function' && matchMedia(COMPACT).matches)
  const compactRef = useRef(compact)
  compactRef.current = compact
  const [best, setBest] = useState<Best | null>(() => readBest(resume?.world.level ?? 1))
  const [newBest, setNewBest] = useState(false)

  const world = useRef<World>(resume?.world ?? createWorld(1, freshSeed()))
  const phaseNow = useRef(phase)
  phaseNow.current = phase
  // the pond is kept while a game is on (the loop moves it without drawing again, so it is read when the page is hidden or goes away)
  useSnapshotSave('number-fish', () => {
    const w = world.current
    if ((phaseNow.current !== 'play' && phaseNow.current !== 'paused') || w.status !== 'play') return null
    const { W, H, level: lv, speedFactor, t, player: p, fish, nextId, spawnIn, eatenInTier, need, eaten, lives, lost, score } = w
    return {
      level: lv, slow: speedFactor < 1, W, H, t, nextId, spawnIn, eatenInTier, need, eaten, lives, lost, score,
      player: { x: p.x, y: p.y, r: p.r, face: p.face, tier: p.tier, spec: p.spec, safe: p.safe },
      fish: fish.map((f) => ({ id: f.id, numKey: f.num.key, spec: f.spec, x: f.x, y: f.y, vx: f.vx, phase: f.phase, w: f.w, r: f.r, kind: f.kind, bumped: f.bumped })),
    }
  })
  const stage = useRef<HTMLDivElement>(null)
  const playerEl = useRef<HTMLDivElement | null>(null)
  const fishEls = useRef(new Map<number, HTMLElement>())
  const keys = useRef(new Set<string>())
  const target = useRef<{ x: number; y: number } | null>(null)
  const scale = useRef(1)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>()
  const lastFace = useRef<1 | -1>(1)

  const rerender = () => setTick((n) => n + 1)

  const begin = useCallback(
    (lv: Level, speedSlow: boolean) => {
      // on a phone the pond takes the shape of the screen it is played on
      const size = compactRef.current ? pondFor(window.innerWidth - 16, window.innerHeight - 64) : WORLD
      world.current = createWorld(lv, freshSeed(), speedSlow ? 0.6 : 1, size)
      fishEls.current.clear()
      keys.current.clear()
      target.current = null
      lastFace.current = 1
      setLevel(lv)
      setBest(readBest(lv))
      setNewBest(false)
      setToast(null)
      setNote('')
      setPhase('play')
      rerender()
      stage.current?.focus({ preventScroll: true })
    },
    [],
  )

  const toReady = (lv: Level) => {
    world.current = createWorld(lv, freshSeed(), slow ? 0.6 : 1)
    fishEls.current.clear()
    setLevel(lv)
    setBest(readBest(lv))
    setToast(null)
    setNote('')
    setPhase('ready')
    rerender()
  }

  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const mq = matchMedia(COMPACT)
    const on = () => setCompact(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const immersive = compact && phase !== 'ready'

  // The pond is drawn at its own size and scaled to fit the stage; if the stage has another shape (a phone turned over in the middle of a game), the pond is
  // centred in it.
  const fit = useCallback(() => {
    const el = stage.current
    if (!el) return
    const { W, H } = world.current
    const s = Math.min(el.clientWidth / W, el.clientHeight / H)
    scale.current = s
    el.style.setProperty('--s', String(s))
    el.style.setProperty('--ox', `${(el.clientWidth - W * s) / 2}px`)
    el.style.setProperty('--oy', `${(el.clientHeight - H * s) / 2}px`)
  }, [])
  useLayoutEffect(fit)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [fit])

  // the page behind a full-screen game does not scroll
  useEffect(() => {
    if (!immersive) return
    const root = document.documentElement
    const was = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = was
    }
  }, [immersive])

  const paint = () => {
    const w = world.current
    const pe = playerEl.current
    if (pe) {
      pe.style.transform = `translate(${w.player.x}px, ${w.player.y}px) translate(-50%, -50%)`
      pe.classList.toggle('safe', w.player.safe > 0)
      if (w.player.face !== lastFace.current) {
        lastFace.current = w.player.face
        pe.dataset.face = w.player.face === 1 ? 'right' : 'left'
      }
    }
    for (const f of w.fish) {
      const el = fishEls.current.get(f.id)
      if (el) el.style.transform = `translate(${f.x}px, ${f.y}px) translate(-50%, -50%)`
    }
  }

  const say = (a: FishSpec, b: FishSpec, rel: '>' | '<' | '=') => {
    setToast({ a, b, rel })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2400)
    const words = rel === '>' ? tc(L('is greater than', 'lebih besar dari')) : rel === '<' ? tc(L('is less than', 'lebih kecil dari')) : tc(L('equals', 'sama dengan'))
    setNote(`${texSpeech(fishTex(a, lang), lang)} ${words} ${texSpeech(fishTex(b, lang), lang)}`)
  }

  const handle = (events: GameEvent[]) => {
    let changed = false
    // one sound per frame: the end of the game, else what the player's fish did
    const end = events.find((e) => e.type === 'won' || e.type === 'lost')
    const sound = end ? (end.type === 'won' ? 'win' : 'lose') : events.some((e) => e.type === 'hurt') ? 'bad' : events.some((e) => e.type === 'grow') ? 'good' : events.some((e) => e.type === 'eat') ? 'place' : events.some((e) => e.type === 'bump') ? 'tap' : null
    if (sound) sfx(sound)
    for (const e of events) {
      if (e.type === 'spawn' || e.type === 'leave') changed = true
      else if (e.type === 'eat') {
        changed = true
        say(e.player, e.fish.spec, '>')
      } else if (e.type === 'hurt') {
        changed = true
        say(e.player, e.fish.spec, '<')
      } else if (e.type === 'bump') say(e.player, e.fish.spec, '=')
      else if (e.type === 'grow') {
        changed = true
        setNote(tc(L('Your fish grew: its number is now ', 'Ikanmu bertumbuh: bilangannya kini ')) + texSpeech(fishTex(e.spec, lang), lang))
      } else if (e.type === 'won' || e.type === 'lost') {
        changed = true
        const w = world.current
        const stars = e.type === 'won' ? starsOf(w.lives) : 0
        const before = readBest(w.level)
        if (!before || w.score > before.score) {
          writeBest(w.level, { score: w.score, stars: Math.max(stars, before?.stars ?? 0) })
          setBest({ score: w.score, stars: Math.max(stars, before?.stars ?? 0) })
          setNewBest(Boolean(before))
        } else if (stars > before.stars) {
          writeBest(w.level, { score: before.score, stars })
          setBest({ score: before.score, stars })
        }
        setPhase(e.type)
      }
    }
    if (changed) rerender()
  }

  // the clock of the game
  useEffect(() => {
    if (phase !== 'play') return
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      const k = keys.current
      const input: Input = {
        kx: (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0),
        ky: (k.has('ArrowDown') || k.has('s') ? 1 : 0) - (k.has('ArrowUp') || k.has('w') ? 1 : 0),
        tx: target.current?.x,
        ty: target.current?.y,
      }
      const events = step(world.current, dt, input)
      paint()
      if (events.length) handle(events)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // a tab nobody is looking at is a paused game
  useEffect(() => {
    const onHide = () => document.hidden && setPhase((p) => (p === 'play' ? 'paused' : p))
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const aim = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = stage.current!.getBoundingClientRect()
    const ox = parseFloat(stage.current!.style.getPropertyValue('--ox')) || 0
    const oy = parseFloat(stage.current!.style.getPropertyValue('--oy')) || 0
    target.current = { x: (e.clientX - rect.left - ox) / scale.current, y: (e.clientY - rect.top - oy) / scale.current }
  }

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) e.preventDefault()
    if (key === ' ' || key === 'p' || key === 'Escape') {
      if (phase === 'play') setPhase('paused')
      else if (phase === 'paused') setPhase('play')
      return
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(key)) {
      keys.current.add(key)
      // the keys take over from the pointer until it moves again
      target.current = null
    }
  }
  const onKeyUp = (e: ReactKeyboardEvent<HTMLDivElement>) => keys.current.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)

  const w = world.current
  const tiers = TIERS[level]
  const hue = (f: Fish) => (f.id * 47) % 360
  const playerW = Math.max(92 + w.player.tier * 7, isDigits(w.player.spec) ? 13 * fishTex(w.player.spec, 'en').length + 52 : 0)
  const stars = w.status === 'won' ? starsOf(w.lives) : 0

  return (
    <section className={`fishgame${immersive ? ' immersive' : ''}`} aria-label={tc(L('Number Fish', 'Ikan Bilangan'))}>
      <div className="chips" role="group" aria-label={tc(L('Level', 'Tingkat'))}>
        {LEVELS.map((l) => (
          <button key={l.id} type="button" className={`chip ${level === l.id ? 'on' : ''}`} aria-pressed={level === l.id} onClick={() => toReady(l.id)} title={tc(l.blurb)}>
            {tc(l.name)}
          </button>
        ))}
        <button type="button" className={`chip ghost ${slow ? 'on' : ''}`} aria-pressed={slow} onClick={() => setSlow(!slow)} title={tc(L('The other fish swim slower: more time to read', 'Ikan lain berenang lebih lambat: lebih banyak waktu untuk membaca'))}>
          {tc(L('Slow fish', 'Ikan lambat'))}
        </button>
        {(phase === 'play' || phase === 'paused') && (
          <button type="button" className="btn ghost sm" onClick={() => setPhase(phase === 'play' ? 'paused' : 'play')}>
            {phase === 'play' ? tc(L('Pause', 'Jeda')) : tc(L('Resume', 'Lanjut'))}
          </button>
        )}
      </div>

      <div className="fishhud">
        <button type="button" className="btn ghost sm fishexit" onClick={() => toReady(level)} aria-label={tc(L('Leave the game', 'Keluar dari game'))}>
          ✕
        </button>
        <span className="pill" aria-label={`${w.lives} ${tc(L('lives', 'nyawa'))}`}>
          {'❤️'.repeat(w.lives)}
          {'🤍'.repeat(LIVES - w.lives)}
        </span>
        <span className="pill brand">
          {tc(L('Score', 'Skor'))} {w.score}
        </span>
        <span className="pill">
          {tc(L('Size', 'Ukuran'))} {w.player.tier + 1}/{tiers.count}
        </span>
        <span className="fishgrow" aria-hidden="true">
          <Bar percent={Math.round((w.eatenInTier / w.need) * 100)} />
        </span>
        <span className="pill" title={tc(L('Fish eaten at this size, and how many it takes to grow', 'Ikan yang dimakan pada ukuran ini, dan berapa yang dibutuhkan untuk tumbuh'))} aria-label={`${w.eatenInTier} ${tc(L('of', 'dari'))} ${w.need} ${tc(L('fish to grow', 'ikan untuk tumbuh'))}`}>
          🐟 {w.eatenInTier}/{w.need}
        </span>
        {best && (
          <span className="pill good" title={tc(L('Your best score at this level', 'Skor terbaikmu pada tingkat ini'))}>
            {tc(L('Best', 'Terbaik'))} {best.score}
          </span>
        )}
        {(phase === 'play' || phase === 'paused') && (
          <button type="button" className="btn ghost sm fishpause" onClick={() => setPhase(phase === 'play' ? 'paused' : 'play')} aria-label={phase === 'play' ? tc(L('Pause', 'Jeda')) : tc(L('Resume', 'Lanjut'))}>
            {phase === 'play' ? '⏸' : '▶'}
          </button>
        )}
      </div>

      <div
        ref={stage}
        className="fishstage"
        style={immersive ? undefined : ({ aspectRatio: `${w.W} / ${w.H}` } as CSSProperties)}
        tabIndex={0}
        role="group"
        aria-label={tc(L('The pond. Swim with the mouse, a finger or the arrow keys, and eat the fish with the smaller number.', 'Kolam. Berenanglah dengan mouse, jari, atau tombol panah, dan makan ikan yang bilangannya lebih kecil.'))}
        onPointerMove={aim}
        onPointerDown={aim}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={() => keys.current.clear()}
      >
        <div className="fishworld" style={{ width: w.W, height: w.H } as CSSProperties}>
          <div className="bubbles" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ left: `${8 + i * 11}%`, animationDelay: `${(i * 0.9) % 6}s`, animationDuration: `${7 + (i % 4)}s` }} />
            ))}
          </div>

          {w.fish.map((f) => (
            <div
              key={f.id}
              className={`fish${f.vx < 0 ? ' left' : ''}`}
              ref={(el) => {
                if (el) {
                  fishEls.current.set(f.id, el)
                  el.style.transform = `translate(${f.x}px, ${f.y}px) translate(-50%, -50%)`
                } else fishEls.current.delete(f.id)
              }}
              style={{ width: f.w, height: f.w * 0.53 }}
            >
              <FishBody hue={hue(f)} left={f.vx < 0} />
              <span className={`fishnum${isDigits(f.spec) ? ' digits' : ''}`}>
                <Tex src={fishTex(f.spec, lang)} />
              </span>
            </div>
          ))}

          <div
            ref={(el) => {
              playerEl.current = el
              if (el) el.style.transform = `translate(${w.player.x}px, ${w.player.y}px) translate(-50%, -50%)`
            }}
            className="fish player"
            data-face={w.player.face === 1 ? 'right' : 'left'}
            style={{ width: playerW, height: playerW * 0.53 }}
          >
            <FishBody hue={45} left={false} />
            <span className={`fishnum${isDigits(w.player.spec) ? ' digits' : ''}`}>
              <Tex src={fishTex(w.player.spec, lang)} />
            </span>
          </div>
        </div>

        {toast && (
          <div className={`fishtoast ${toast.rel === '>' ? 'good' : toast.rel === '<' ? 'bad' : ''}`} aria-hidden="true">
            <Tex src={fishTex(toast.a, lang)} /> <b>{toast.rel}</b> <Tex src={fishTex(toast.b, lang)} />
          </div>
        )}

        {phase !== 'play' && (
          <div className="fishveil">
            {phase === 'ready' && (
              <div className="fishcard">
                <h3>{tc(L('Number Fish', 'Ikan Bilangan'))}</h3>
                <button type="button" className="btn" onClick={() => begin(level, slow)} style={{ marginBottom: 10 }}>
                  {tc(L('Start', 'Mulai'))}
                </button>
                <ul>
                  <li>{tc(L('Swim with the mouse, a finger, or the arrow keys or W A S D.', 'Berenanglah dengan mouse, jari, atau tombol panah atau W A S D.'))}</li>
                  <li>{tc(L('Your fish eats a fish with a smaller number than its own.', 'Ikanmu memakan ikan yang bilangannya lebih kecil daripada miliknya.'))}</li>
                  <li>{tc(L('A fish with a larger number eats you: you lose a life.', 'Ikan yang bilangannya lebih besar memakanmu: kamu kehilangan satu nyawa.'))}</li>
                  {level !== 0 && <li className="more">{tc(L('Equal numbers, written in another way, leave each other alone.', 'Bilangan yang sama, ditulis dengan cara lain, saling membiarkan.'))}</li>}
                  <li className="more">{tc(L(`Eat ${tiers.need} fish to grow into a larger number; the bigger your fish, the more it has to eat to grow again. Reach your last size to win.`, `Makan ${tiers.need} ikan untuk tumbuh menjadi bilangan yang lebih besar; makin besar ikanmu, makin banyak yang harus dimakan untuk tumbuh lagi. Capai ukuran terakhir untuk menang.`))}</li>
                </ul>
              </div>
            )}
            {phase === 'paused' && (
              <div className="fishcard">
                <h3>{tc(L('Paused', 'Jeda'))}</h3>
                <div className="row" style={{ gap: 8, justifyContent: 'center' }}>
                  <button type="button" className="btn" onClick={() => setPhase('play')}>
                    {tc(L('Resume', 'Lanjut'))}
                  </button>
                  <button type="button" className="btn ghost" onClick={() => begin(level, slow)}>
                    {tc(L('Start over', 'Mulai ulang'))}
                  </button>
                </div>
              </div>
            )}
            {(phase === 'won' || phase === 'lost') && (
              <div className="fishcard" role="status">
                <h3>
                  {phase === 'won' ? (
                    <>
                      <span aria-label={`${stars} ${tc(L('stars', 'bintang'))}`}>
                        {'★'.repeat(stars)}
                        <span className="muted">{'☆'.repeat(3 - stars)}</span>
                      </span>{' '}
                      {tc(L('You are fully grown!', 'Kamu sudah tumbuh penuh!'))}
                    </>
                  ) : (
                    tc(L('You were eaten.', 'Kamu dimakan.'))
                  )}
                </h3>
                <p className="muted">
                  {tc(L('Score', 'Skor'))} {w.score} · {w.eaten} {tc(L('fish eaten', 'ikan dimakan'))}
                  {newBest ? ` · ${tc(L('a new best!', 'rekor baru!'))}` : ''}
                </p>
                <div className="row" style={{ gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button type="button" className="btn" onClick={() => begin(level, slow)}>
                    {tc(L('Play again', 'Main lagi'))}
                  </button>
                  {phase === 'won' && level < 3 && (
                    <button type="button" className="btn soft" onClick={() => begin((level + 1) as Level, slow)}>
                      {tc(L('Next level', 'Tingkat berikutnya'))}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {note}
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>
        {tc(L('Space or P pauses. The eaten fish and the fish that ate you are shown as a comparison at the top of the pond.', 'Spasi atau P menjeda. Ikan yang kamu makan dan ikan yang memakanmu ditunjukkan sebagai perbandingan di bagian atas kolam.'))}
      </p>
    </section>
  )
}
