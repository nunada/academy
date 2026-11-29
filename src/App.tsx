import { Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { safeNext } from './lib/nextpath'
import { Suspense, lazy, type ReactNode } from 'react'
import Layout from './components/Layout'
import { useStore } from './app/store'
import { useI18n } from './i18n'
import { hasClassPage } from './lib/roles'

import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Catalog from './pages/Catalog'
import CourseMap from './pages/CourseMap'
import LessonPage from './pages/LessonPage'
import ProjectPage from './pages/ProjectPage'
import Playground from './pages/Playground'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import PublicProfile from './pages/PublicProfile'
import Certificate from './pages/Certificate'
import Teacher from './pages/Teacher'
import ResetPassword from './pages/ResetPassword'
import Help from './pages/Help'
import Articles from './pages/Articles'
import About from './pages/About'
import Games from './pages/Games'

// An article pulls in the figure drawing and the interactive widgets; nobody
// who is not reading one needs them.
const ArticlePage = lazy(() => import('./pages/ArticlePage'))
// A game pulls in its engine and its board; nobody who is not playing needs them.
const GamePage = lazy(() => import('./pages/GamePage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, user } = useStore()
  const { t } = useI18n()
  const location = useLocation()

  if (!ready) return <main className="page center muted">{t('loading')}</main>
  if (!user) return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  return <>{children}</>
}

/** The sign-in page. Somebody who is signed in (or has just signed in there) goes on to where they came from, when the address asks for it, else to the courses. */
function AuthGate() {
  const { ready, user } = useStore()
  const [params] = useSearchParams()
  return ready && user ? <Navigate to={safeNext(params.get('next')) ?? '/learn'} replace /> : <Auth />
}

/** Same shape as RequireAuth, one condition further on.
 *
 *  This decides what to render, not what may be read: the roster comes from
 *  security-definer functions that check the caller's role themselves. Somebody
 *  editing this check in their own browser gets an empty page and a refusal. */
function RequireTeacher({ children }: { children: ReactNode }) {
  const { ready, state } = useStore()
  const { t } = useI18n()

  if (!ready || !state) return <main className="page center muted">{t('loading')}</main>
  // A teacher gets the page whether or not they have been approved yet: it tells a pending one where they stand.
  if (!hasClassPage(state.profile)) return <Navigate to="/learn" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<AuthGate />} />
        {/* No auth guard and no redirect-if-signed-in. A recovery link signs
            you in on arrival, so both would bounce the visitor away from the
            page the link was for. */}
        <Route path="/reset-password" element={<ResetPassword />} />
        {/* Open to everybody, signed in or not: a visitor deciding whether to
            sign up is exactly who the guide is for. */}
        <Route path="/help" element={<Help />} />
        {/* What the site is, one address per language like an article: /about and /tentang. Open to everybody. */}
        <Route path="/about" element={<About routeLang="en" />} />
        <Route path="/tentang" element={<About routeLang="id" />} />
        {/* Articles are public and unordered, unlike a course, and each has an
            address per language: /articles/real-numbers, /artikel/bilangan-real. */}
        <Route path="/articles" element={<Articles routeLang="en" />} />
        <Route path="/artikel" element={<Articles routeLang="id" />} />
        <Route
          path="/articles/:slug"
          element={
            <Suspense fallback={<main className="page muted">…</main>}>
              <ArticlePage routeLang="en" />
            </Suspense>
          }
        />
        <Route
          path="/artikel/:slug"
          element={
            <Suspense fallback={<main className="page muted">…</main>}>
              <ArticlePage routeLang="id" />
            </Suspense>
          }
        />

        {/* Games are public too, one address per language like the articles: /games/real-number-match, /permainan/pasangkan-bilangan-real. */}
        <Route path="/games" element={<Games routeLang="en" />} />
        <Route path="/permainan" element={<Games routeLang="id" />} />
        <Route
          path="/games/:slug"
          element={
            <Suspense fallback={<main className="page muted">…</main>}>
              <GamePage routeLang="en" />
            </Suspense>
          }
        />
        <Route
          path="/permainan/:slug"
          element={
            <Suspense fallback={<main className="page muted">…</main>}>
              <GamePage routeLang="id" />
            </Suspense>
          }
        />

        <Route
          path="/learn"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/catalog"
          element={
            <RequireAuth>
              <Catalog />
            </RequireAuth>
          }
        />
        <Route
          path="/course/:courseId"
          element={
            <RequireAuth>
              <CourseMap />
            </RequireAuth>
          }
        />
        <Route
          path="/course/:courseId/lesson/:itemId"
          element={
            <RequireAuth>
              <LessonPage />
            </RequireAuth>
          }
        />
        <Route
          path="/course/:courseId/project/:itemId"
          element={
            <RequireAuth>
              <ProjectPage />
            </RequireAuth>
          }
        />
        <Route
          path="/playground"
          element={
            <RequireAuth>
              <Playground />
            </RequireAuth>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <RequireAuth>
              <Leaderboard />
            </RequireAuth>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />
        <Route
          path="/u/:userId"
          element={
            <RequireAuth>
              <PublicProfile />
            </RequireAuth>
          }
        />
        <Route
          path="/teacher"
          element={
            <RequireAuth>
              <RequireTeacher>
                <Teacher />
              </RequireTeacher>
            </RequireAuth>
          }
        />
        <Route
          path="/certificate/:kind/:refId"
          element={
            <RequireAuth>
              <Certificate />
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
