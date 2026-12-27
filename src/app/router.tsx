import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { PageLoader } from '@/components/common/PageLoader'

const HomePage = lazy(() => import('@/pages/HomePage'))
const SurahListPage = lazy(() => import('@/pages/SurahListPage'))
const ReaderPage = lazy(() => import('@/pages/ReaderPage'))
const BookmarkPage = lazy(() => import('@/pages/BookmarkPage'))
const SearchPage = lazy(() => import('@/pages/SearchPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const TafsirPage = lazy(() => import('@/pages/TafsirPage'))

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: (
          <Lazy>
            <HomePage />
          </Lazy>
        ),
      },
      {
        path: 'surah',
        element: (
          <Lazy>
            <SurahListPage />
          </Lazy>
        ),
      },
      {
        path: 'surah/:id',
        element: (
          <Lazy>
            <ReaderPage />
          </Lazy>
        ),
      },
      {
        path: 'surah/:id/tafsir',
        element: (
          <Lazy>
            <TafsirPage />
          </Lazy>
        ),
      },
      {
        path: 'surah/:id/:ayah',
        element: (
          <Lazy>
            <ReaderPage />
          </Lazy>
        ),
      },
      {
        path: 'bookmarks',
        element: (
          <Lazy>
            <BookmarkPage />
          </Lazy>
        ),
      },
      {
        path: 'search',
        element: (
          <Lazy>
            <SearchPage />
          </Lazy>
        ),
      },
      {
        path: 'settings',
        element: (
          <Lazy>
            <SettingsPage />
          </Lazy>
        ),
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
])
