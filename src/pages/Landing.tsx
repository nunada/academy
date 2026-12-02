import { Link } from 'react-router-dom'
import type { CourseInfo } from '../content/types'
import { useI18n } from '../i18n'
import { COURSES, PATHS, coursesIn } from '../content/catalog'
import { Logo } from '../components/Logo'
import { useStore } from '../app/store'
import { HOME_GAMES, gameById } from '../content/games'
import { gameCoverSvg } from '../content/gamecovers'
import { gamePath, gamesPath } from '../lib/gameSeo'

export default function Landing() {
  const { t, tc, lang } = useI18n()
  const { user, ready } = useStore()
  const live = (track: 'code' | 'math'): CourseInfo[] => coursesIn(track).filter((c) => c.available)
  // Derived, not written out by hand: the sentence went stale every time a
  // course moved from the roadmap into the catalogue.
  const soon = COURSES.filter((c) => !c.available).map((c) => tc(c.title))

  const card = (c: CourseInfo) => (
    <div className="card" key={c.id}>
      <div className="row">
        <span style={{ fontSize: '1.7rem' }}>{c.icon}</span>
        <div>
          <b>{tc(c.title)}</b>
          <div className="small muted">{tc(c.level)}</div>
        </div>
      </div>
      <p className="small muted" style={{ marginTop: 10 }}>
        {tc(c.tagline)}
      </p>
      <div className="row small muted">
        <span className="pill">
          {c.lessons} {t('lessonsWord')}
        </span>
        <span className="pill">
          {c.projects} {t('projectsWord')}
        </span>
      </div>
    </div>
  )

  return (
    <main className="page">
      <section className="hero">
        <Logo size={72} title="Nunada" />
        <h1 style={{ marginTop: 16 }}>{t('heroTitle')}</h1>
        <p>{t('heroBody')}</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
          {ready && user ? (
            <Link className="btn" to="/learn">
              {t('continueLearning')}
            </Link>
          ) : (
            <>
              <Link className="btn" to="/auth?mode=signup">
                {t('getStarted')}
              </Link>
              <Link className="btn ghost" to="/auth">
                {t('iHaveAccount')}
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="grid three" style={{ marginTop: 42 }}>
        <div className="card">
          <div style={{ fontSize: '1.6rem' }}>🪜</div>
          <h3>{t('featScaffold')}</h3>
          <p className="muted small">{t('featScaffoldBody')}</p>
        </div>
        <div className="card">
          <div style={{ fontSize: '1.6rem' }}>🛠️</div>
          <h3>{t('featProjects')}</h3>
          <p className="muted small">{t('featProjectsBody')}</p>
        </div>
        <div className="card">
          <div style={{ fontSize: '1.6rem' }}>🏆</div>
          <h3>{t('featCompete')}</h3>
          <p className="muted small">{t('featCompeteBody')}</p>
        </div>
      </section>

      <section style={{ marginTop: 42 }}>
        <h2>{t('trackMath')}</h2>
        <div className="grid two">{live('math').map(card)}</div>

        <h2 style={{ marginTop: 32 }}>{t('trackCode')}</h2>
        <div className="grid two">
          {live('code').map(card)}
          {PATHS.filter((p) => p.available).map((p) => (
            <div className="card" key={p.id}>
              <div className="row">
                <span style={{ fontSize: '1.7rem' }}>{p.icon}</span>
                <div>
                  <b>{tc(p.title)}</b>
                  <div className="small muted">{t('pathWord')}</div>
                </div>
              </div>
              <p className="small muted" style={{ marginTop: 10 }}>
                {tc(p.blurb)}
              </p>
            </div>
          ))}
        </div>
        {soon.length > 0 && (
          <p className="small muted" style={{ marginTop: 14 }}>
            {soon.join(', ')}{' '}
            {tc({
              en: 'are on the roadmap — see the catalog.',
              id: 'ada di peta jalan — lihat katalog.',
            })}
          </p>
        )}
      </section>

      <section style={{ marginTop: 42 }} aria-labelledby="home-games">
        <h2 id="home-games">{tc({ en: 'Games to try', id: 'Game untuk dicoba' })}</h2>
        <p className="muted" style={{ maxWidth: '62ch' }}>
          {tc({ en: 'Short games that train one skill at a time. No account needed.', id: 'Permainan singkat yang melatih satu keterampilan sekaligus. Tidak perlu akun.' })}
        </p>
        <div className="grid three" style={{ marginTop: 14 }}>
          {HOME_GAMES.map((id) => {
            const g = gameById(id)
            if (!g) return null
            return (
              <Link key={g.id} className="card artcard gamecard" to={gamePath(lang, g)}>
                <div className="artcover" aria-hidden="true" dangerouslySetInnerHTML={{ __html: gameCoverSvg(g.id) }} />
                <h3 style={{ fontSize: '1.05rem', margin: '6px 0' }}>{tc(g.title)}</h3>
                <p className="small muted">{tc(g.tagline)}</p>
              </Link>
            )
          })}
        </div>
        <p style={{ marginTop: 14 }}>
          <Link to={gamesPath(lang)}>{tc({ en: 'See all games', id: 'Lihat semua game' })}</Link>
        </p>
      </section>
    </main>
  )
}
