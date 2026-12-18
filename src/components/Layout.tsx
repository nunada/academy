import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../app/store'
import { useI18n } from '../i18n'
import { useAllCourses } from '../app/curriculum'
import { describeTrophy } from '../lib/progress'
import { useTheme, type ThemePref } from '../lib/theme'
import { Hearts, ShareButton } from './ui'
import { Logo } from './Logo'
import { FeedbackWidget } from './FeedbackWidget'
import type { Profile } from '../lib/db'
import { hasClassPage, isAdmin, isStaff, staffXpLabel } from '../lib/roles'
import { aboutPath } from '../lib/aboutSeo'
import { gamesPath } from '../lib/gameSeo'
import { ORG } from '../content/org'

function LangToggle() {
  const { lang, setLang } = useI18n()
  return (
    <div className="tabs" style={{ marginBottom: 0 }}>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>
        EN
      </button>
      <button className={lang === 'id' ? 'on' : ''} onClick={() => setLang('id')} aria-pressed={lang === 'id'}>
        ID
      </button>
    </div>
  )
}

/** Light, dark, or follow the system. The saved choice is applied before the first paint (index.html),
 *  so this only shows it and changes it. Three buttons where there is room; on a phone a single button
 *  that shows the current choice and cycles to the next, to keep the top bar to one short row. */
function ThemeToggle() {
  const { t } = useI18n()
  const { pref, setPref } = useTheme()
  const options: { id: ThemePref; icon: string; label: string }[] = [
    { id: 'light', icon: '☀️', label: t('themeLight') },
    { id: 'dark', icon: '🌙', label: t('themeDark') },
    { id: 'system', icon: '🖥️', label: t('themeSystem') },
  ]
  const current = options.find((o) => o.id === pref) ?? options[2]
  const next = options[(options.indexOf(current) + 1) % options.length]
  return (
    <>
      <div className="tabs themesw themegroup" role="group" aria-label={t('themeLabel')}>
        {options.map((o) => (
          <button key={o.id} className={pref === o.id ? 'on' : ''} onClick={() => setPref(o.id)} aria-pressed={pref === o.id} aria-label={o.label} title={o.label}>
            {o.icon}
          </button>
        ))}
      </div>
      <button className="themecycle" onClick={() => setPref(next.id)} aria-label={`${t('themeLabel')}: ${current.label}`} title={`${t('themeLabel')}: ${current.label}`}>
        {current.icon}
      </button>
    </>
  )
}

/** Split in two on purpose. Naming a module trophy needs the curricula, and a
 *  hook cannot be called conditionally — so the guard lives out here, and the
 *  half that asks for them only mounts when there is a toast to name. Layout
 *  renders on every page, including the landing page a signed-out visitor sees,
 *  and that page has no business fetching a curriculum. */
function TrophyToasts() {
  const { freshTrophies } = useStore()
  if (!freshTrophies.length) return null
  return <TrophyList ids={freshTrophies} />
}

function TrophyList({ ids }: { ids: string[] }) {
  const { clearFreshTrophies } = useStore()
  const { tc, lang } = useI18n()
  // A trophy is only ever awarded after the curricula have been read, so by
  // the time a toast appears these are already in the cache.
  const courses = useAllCourses()
  return (
    <div className="toasts">
      {ids.map((id) => {
        const t = describeTrophy(id, courses ?? [])
        const title = tc(t.title)
        const shareText =
          lang === 'id'
            ? `Aku baru saja meraih trofi "${title}" di Nunada Academy! 🏆`
            : `I just earned the "${title}" trophy on Nunada Academy! 🏆`
        return (
          <div className="toast" key={id} onClick={clearFreshTrophies} role="status">
            <span style={{ fontSize: '1.5rem' }}>{t.icon}</span>
            <div>
              <b>{title}</b>
              <div className="small muted">{tc(t.desc)}</div>
              <div style={{ marginTop: 6 }}>
                <ShareButton text={shareText} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export interface TopBarProps {
  signedIn: boolean
  /** The signed-in account's role and approval, which decide the menu and what the XP counter says. */
  profile: Pick<Profile, 'role' | 'approval'> | null
  xp: number
  hearts: number
  nextHeartIn: number | null
  localMode: boolean
  onSignOut: () => void
}

/** The brand, the menu, and the controls. On a phone the controls share one row with the logo and the
 *  menu scrolls sideways on a second row (see the max-width rules in styles.css). */
export function TopBar({ signedIn, profile, xp, hearts, nextHeartIn, localMode, onSignOut }: TopBarProps) {
  const { t, lang } = useI18n()
  const staff = isStaff(profile)
  const classPage = hasClassPage(profile)
  // The article list has one address per language.
  const articlesPath = lang === 'id' ? '/artikel' : '/articles'

  // On a phone the menu is behind a burger button. It closes on a page change, on Escape, and on a tap outside it.
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const burger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLElement>(null)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      burger.current?.focus()
    }
    const onTap = (e: PointerEvent) => {
      const n = e.target as Node
      if (!menu.current?.contains(n) && !burger.current?.contains(n)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onTap)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onTap)
    }
  }, [open])

  return (
    // `guest`: a signed-out visitor has more words in this row (the links and the log-in button), which have their own narrow-screen rules
    <header className={signedIn ? 'topbar' : 'topbar guest'}>
      {signedIn && (
        <button
          ref={burger}
          type="button"
          className={open ? 'burger on' : 'burger'}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mainnav"
          aria-label={open ? t('menuClose') : t('menuOpen')}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      )}
      {/* the name is given here too: on a narrow screen only the logo is drawn, and the logo is hidden from a screen reader */}
      <Link className="brand" to="/" aria-label="Nunada Academy">
        <span className="mark">
          <Logo size={30} />
        </span>
        <span>
          <span className="brand-name">Nunada Academy</span>
          <small>{t('appTagline')}</small>
        </span>
      </Link>

      {signedIn && (
        <nav id="mainnav" ref={menu} className={open ? 'nav open' : 'nav'} aria-label={t('mainNavLabel')}>
          <NavLink to="/learn">{t('navLearn')}</NavLink>
          <NavLink to="/catalog">{t('navCatalog')}</NavLink>
          <NavLink to="/playground">{t('navPlayground')}</NavLink>
          <NavLink to="/leaderboard">{t('navLeaderboard')}</NavLink>
          <NavLink to="/profile">{t('navProfile')}</NavLink>
          <NavLink to={articlesPath}>{t('navArticles')}</NavLink>
          <NavLink to={gamesPath(lang)}>{t('navGames')}</NavLink>
          <NavLink to="/help">{t('navHelp')}</NavLink>
          {classPage && <NavLink to="/teacher">{isAdmin(profile) ? t('navAdmin') : t('navTeacher')}</NavLink>}
          {/* the sign-out button leaves the top bar on a phone, to make room for the burger: it is the last item of the menu instead */}
          <button type="button" className="navsignout" onClick={onSignOut}>
            {t('signOut')}
          </button>
        </nav>
      )}

      <span className="spacer" />

      {signedIn && (
        <>
          <span className="pill brand" title={t('totalXpLabel')}>
            ⚡ {staff && profile ? staffXpLabel(profile) : xp}
          </span>
          <Hearts count={hearts} nextIn={nextHeartIn} infinite={staff} />
        </>
      )}
      {localMode && (
        <span className="pill warn" title={t('localModeNote')}>
          {t('localModeBadge')}
        </span>
      )}
      {!signedIn && (
        <>
          <Link className="btn ghost sm" to={articlesPath}>
            {t('navArticles')}
          </Link>
          <Link className="btn ghost sm gamesbtn" to={gamesPath(lang)}>
            {t('navGames')}
          </Link>
          <Link className="btn ghost sm morebtn" to="/help">
            {t('navHelp')}
          </Link>
          <Link className="btn sm loginbtn" to="/auth">
            <span className="long">{t('navLogin')}</span>
            <span className="short">{t('navLoginShort')}</span>
          </Link>
        </>
      )}
      <ThemeToggle />
      <LangToggle />
      {signedIn && (
        <button className="btn ghost sm signout" onClick={onSignOut} aria-label={t('signOut')} title={t('signOut')}>
          <span className="t">{t('signOut')}</span>
          <span className="i" aria-hidden="true">
            🚪
          </span>
        </button>
      )}
    </header>
  )
}

/** The first stop of the keyboard: a link that jumps over the menu to the page's main region. A single-page app does not reload, so the
 *  same component also tells a screen reader that the page changed, by reading the new title in a polite live region. */
function SkipLinkAndAnnouncer() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const [said, setSaid] = useState('')
  useEffect(() => {
    // a page sets its title when it has loaded, which can be after the route changed: say the title once it has settled
    let id: ReturnType<typeof setTimeout>
    const say = () => {
      clearTimeout(id)
      id = setTimeout(() => setSaid(document.title), 600)
    }
    say()
    const titleEl = document.querySelector('title')
    const watcher = new MutationObserver(say)
    if (titleEl) watcher.observe(titleEl, { childList: true, characterData: true, subtree: true })
    return () => {
      clearTimeout(id)
      watcher.disconnect()
    }
  }, [pathname])
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          const target = document.querySelector<HTMLElement>('main, .page')
          if (!target) return
          target.setAttribute('tabindex', '-1')
          target.focus()
          target.scrollIntoView()
        }}
      >
        {t('skipToContent')}
      </a>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {said}
      </div>
    </>
  )
}

/** A line of links at the bottom of every page, so that the page that says what the site is, and the articles, are one click from anywhere
 *  (and a crawler that reaches any page can reach them). */
function SiteFooter() {
  const { t, lang } = useI18n()
  return (
    <footer className="sitefoot">
      <span>
        © {new Date().getFullYear()} {ORG.name} · {t('footerTagline')}
      </span>
      <nav aria-label={t('footerNavLabel')}>
        <Link to={aboutPath(lang)}>{t('navAbout')}</Link>
        <Link to={lang === 'id' ? '/artikel' : '/articles'}>{t('navArticles')}</Link>
        <Link to={gamesPath(lang)}>{t('navGames')}</Link>
        <Link to="/help">{t('navHelp')}</Link>
        <a href={ORG.sameAs[0]} rel="noopener">
          GitHub
        </a>
      </nav>
    </footer>
  )
}

export default function Layout() {
  const { user, state, signOut, hearts, nextHeartIn, xpTotal, mode } = useStore()

  return (
    <div className="app">
      <SkipLinkAndAnnouncer />
      <TopBar
        signedIn={Boolean(user)}
        profile={state?.profile ?? null}
        xp={xpTotal}
        hearts={hearts}
        nextHeartIn={nextHeartIn}
        localMode={mode === 'local'}
        onSignOut={() => void signOut()}
      />

      <Outlet />
      <SiteFooter />
      <TrophyToasts />
      <FeedbackWidget />
    </div>
  )
}
