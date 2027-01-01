import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import type { Lang } from '../content/types'
import { GAMES, GAMES_PAGE, type GameId } from '../content/games'
import { gamePath, gameSeo, gamesPath } from '../lib/gameSeo'
import { siteUrl, useSeo } from '../lib/useSeo'
import { useRouteLang } from '../lib/useRouteLang'
import { useI18n } from '../i18n'
import { Rich, RichBlock } from '../components/ui'
import { PageViews } from '../components/ViewCount'
import { useSound } from '../lib/sound'
import { useCompactScreen } from '../lib/useCompactScreen'
import RealMatchGame from '../components/games/RealMatchGame'
import NumberFishGame from '../components/games/NumberFishGame'
import CodeMazeGame from '../components/games/CodeMazeGame'
import NumberLineGame from '../components/games/NumberLineGame'
import DominoGame from '../components/games/DominoGame'
import RumahGame from '../components/games/RumahGame'
import NumberMazeGame from '../components/games/NumberMazeGame'
import NurikabeGame from '../components/games/NurikabeGame'
import HashiGame from '../components/games/HashiGame'
import SumpleteGame from '../components/games/SumpleteGame'
import NonogramGame from '../components/games/NonogramGame'
import MathSnakeGame from '../components/games/MathSnakeGame'
import TicTacLogicGame from '../components/games/TicTacLogicGame'
import SudokuGame, { SumSudokuGame } from '../components/games/SudokuGame'
import TriangleGame from '../components/games/TriangleGame'

/** The game itself, by id. A new game is one more case here, one more entry in `content/games.ts`, and one more `lib/` engine. */
const PLAYERS: Record<GameId, () => ReactNode> = {
  'real-number-match': () => <RealMatchGame />,
  'number-fish': () => <NumberFishGame />,
  'code-maze': () => <CodeMazeGame />,
  'number-line': () => <NumberLineGame />,
  'math-domino': () => <DominoGame />,
  'multiplication-house': () => <RumahGame op="times" />,
  'addition-house': () => <RumahGame op="plus" />,
  'number-maze': () => <NumberMazeGame />,
  nurikabe: () => <NurikabeGame />,
  hashi: () => <HashiGame />,
  'tic-tac-logic': () => <TicTacLogicGame />,
  sudoku: () => <SudokuGame />,
  'sum-sudoku': () => <SumSudokuGame />,
  triangles: () => <TriangleGame />,
  sumplete: () => <SumpleteGame />,
  nonogram: () => <NonogramGame />,
  'math-snake': () => <MathSnakeGame />,
}

/** the button that turns the game sounds on and off; the choice holds for every game */
function SoundToggle({ lang, short = false }: { lang: string; short?: boolean }) {
  const { on, setOn } = useSound()
  const id = lang === 'id'
  const label = on ? (id ? 'Suara nyala' : 'Sound on') : id ? 'Suara mati' : 'Sound off'
  return (
    <button type="button" className="btn soft sm soundtoggle" aria-pressed={on} aria-label={short ? label : undefined} onClick={() => setOn(!on)}>
      <span aria-hidden="true">{on ? '🔊' : '🔇'}</span>
      {short ? null : ` ${label}`}
    </button>
  )
}

/** On a phone the game takes the whole screen, as Number Fish always did once it started: a thin bar (back, name, sound, about) and the game under it.
 *  "About" folds the screen back into the page, which has the rules, the questions and the site's own header. Parts of the page that are covered cannot take focus. */
function GameScreen({ game, routeLang, children }: { game: (typeof GAMES)[number]; routeLang: Lang; children: ReactNode }) {
  const { tc, lang } = useI18n()
  const compact = useCompactScreen()
  const navigate = useNavigate()
  const [folded, setFolded] = useState(false)
  const full = compact && !folded
  const bodyRef = useRef<HTMLDivElement>(null)
  const id = lang === 'id'

  // a new game starts in the full screen again, and so does a phone turned upright
  useEffect(() => setFolded(false), [game.id])

  useEffect(() => {
    if (!full) return
    const root = document.documentElement
    const was = root.style.overflow
    root.style.overflow = 'hidden'
    const covered = [...document.querySelectorAll<HTMLElement>('header.topbar, footer, .skip')]
    covered.forEach((el) => el.setAttribute('inert', ''))
    bodyRef.current?.scrollTo(0, 0)
    return () => {
      root.style.overflow = was
      covered.forEach((el) => el.removeAttribute('inert'))
    }
  }, [full, game.id])

  if (!compact) return <>{children}</>
  if (folded) {
    return (
      <>
        <p className="gamefoldbar">
          <button type="button" className="btn soft sm" onClick={() => setFolded(false)}>
            {id ? '⛶ Layar penuh' : '⛶ Full screen'}
          </button>
        </p>
        {children}
      </>
    )
  }
  return (
    <div className="gamescreen" role="group" aria-label={tc(game.title)}>
      <div className="gamebar">
        <button type="button" className="btn ghost sm" onClick={() => navigate(gamesPath(lang))} aria-label={id ? 'Kembali ke daftar permainan' : 'Back to the games'}>
          ←
        </button>
        <strong className="gamebartitle" lang={routeLang}>
          {tc(game.title).split(':')[0]}
        </strong>
        <SoundToggle lang={lang} short />
        <button type="button" className="btn ghost sm" onClick={() => setFolded(true)} aria-label={id ? 'Tentang permainan ini dan cara bermain' : 'About this game and how to play'}>
          ⓘ
        </button>
      </div>
      <div className="gamescreenbody" ref={bodyRef}>
        {children}
      </div>
    </div>
  )
}

/** A game's page: the game on top, then what it is, how to play it and what it practises, in words a visitor and a search engine can both read.
 *  The words come from `content/games.ts`, the same file the build draws the static HTML from. */
export default function GamePage({ routeLang }: { routeLang: Lang }) {
  const { slug } = useParams()
  const { tc, lang } = useI18n()
  const game = GAMES.find((g) => g.slug[routeLang] === slug)

  useRouteLang(routeLang, (l) => (game ? gamePath(l, game) : null))
  useSeo(useMemo(() => (game ? gameSeo(game, siteUrl(), routeLang) : null), [game, routeLang]))

  if (!game) return <Navigate to={gamesPath(lang)} replace />
  const other: Lang = routeLang === 'en' ? 'id' : 'en'

  return (
    <main className="page article gamepage">
      <nav className="crumbs" aria-label={lang === 'id' ? 'Jejak halaman' : 'Breadcrumb'}>
        <Link to="/">{lang === 'id' ? 'Beranda' : 'Home'}</Link>
        <span aria-hidden="true">›</span>
        <Link to={gamesPath(lang)}>{tc(GAMES_PAGE.title)}</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{tc(game.title)}</span>
      </nav>

      <article className="article-body" lang={routeLang}>
        <header>
          <h1>{tc(game.title)}</h1>
          <p className="artmeta">
            <PageViews kind="game" slug={game.id} />
            <SoundToggle lang={lang} />
          </p>
        </header>

        <section className="answerbox" aria-labelledby="quick-answer">
          <h2 id="quick-answer">{lang === 'id' ? 'Jawaban singkat' : 'Quick answer'}</h2>
          <p>
            <Rich text={tc(game.answer)} />
          </p>
        </section>

        <GameScreen game={game} routeLang={routeLang}>
          {PLAYERS[game.id]()}
        </GameScreen>

        {game.sections.map((s) => (
          <section key={s.id} className="artsection" aria-labelledby={s.id}>
            <h2 id={s.id}>
              {tc(s.heading)}
              <a className="anchor" href={`#${s.id}`} aria-label={lang === 'id' ? 'Link ke bagian ini' : 'Link to this section'}>
                #
              </a>
            </h2>
            <RichBlock text={tc(s.text)} />
          </section>
        ))}

        <section className="artsection" aria-labelledby="faq">
          <h2 id="faq">{lang === 'id' ? 'Pertanyaan yang sering diajukan' : 'Frequently asked questions'}</h2>
          <div className="faq">
            {game.faq.map((f, i) => (
              <details key={i}>
                <summary>{tc(f.q)}</summary>
                <Rich text={tc(f.a)} />
              </details>
            ))}
          </div>
        </section>

        <p className="small muted" style={{ marginTop: 32 }}>
          <Link to={gamePath(other, game)} hrefLang={other}>
            {routeLang === 'en' ? 'Mainkan dalam Bahasa Indonesia' : 'Play in English'}
          </Link>
        </p>
      </article>
    </main>
  )
}
