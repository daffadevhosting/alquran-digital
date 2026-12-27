import { type ReactNode, createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react'
import { useTheme } from '@/hooks/useTheme'
import {
  getBookmarks,
  addBookmark,
  removeBookmark,
  isBookmarked,
  getReadingProgress,
  setReadingProgress,
  getReaderSettings,
  saveReaderSettings,
} from '@/services/storage'
import type { Bookmark, ReadingProgress, ReaderSettings, QariId } from '@/types/quran'

/* ---------- Theme Context ---------- */
interface ThemeContextValue {
  theme: ReaderSettings['theme']
  setTheme: (t: ReaderSettings['theme']) => void
  toggle: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useThemeContext() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useThemeContext must be used within Providers')
  return ctx
}

/* ---------- Bookmarks Context ---------- */
interface BookmarkContextValue {
  bookmarks: Bookmark[]
  add: (surah: number, ayah: number, surahName?: string, note?: string) => void
  remove: (surah: number, ayah: number) => void
  has: (surah: number, ayah: number) => boolean
  refresh: () => void
}

const BookmarkContext = createContext<BookmarkContextValue | null>(null)

export function useBookmarks() {
  const ctx = useContext(BookmarkContext)
  if (!ctx) throw new Error('useBookmarks must be used within Providers')
  return ctx
}

/* ---------- Settings Context ---------- */
interface SettingsContextValue {
  settings: ReaderSettings
  update: (partial: Partial<ReaderSettings>) => void
  setQari: (id: QariId) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within Providers')
  return ctx
}

/* ---------- Progress Context ---------- */
interface ProgressContextValue {
  progress: ReadingProgress | null
  update: (surah: number, ayah: number) => void
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within Providers')
  return ctx
}

/* ---------- Combined Providers ---------- */
export function Providers({ children }: { children: ReactNode }) {
  const themeApi = useTheme()

  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => getBookmarks())
  const [settings, setSettings] = useState<ReaderSettings>(() => getReaderSettings())
  const [progress, setProgress] = useState<ReadingProgress | null>(() => getReadingProgress())

  const refreshBookmarks = useCallback(() => setBookmarks(getBookmarks()), [])
  const addBm = useCallback((surah: number, ayah: number, surahName?: string, note?: string) => {
    addBookmark({ surah, ayah, surahName, note })
    refreshBookmarks()
  }, [refreshBookmarks])
  const removeBm = useCallback((surah: number, ayah: number) => {
    removeBookmark(surah, ayah)
    refreshBookmarks()
  }, [refreshBookmarks])
  const hasBm = useCallback((surah: number, ayah: number) => isBookmarked(surah, ayah), [bookmarks])

  const updateSettings = useCallback((partial: Partial<ReaderSettings>) => {
    const next = saveReaderSettings(partial)
    setSettings(next)
  }, [])
  const setQari = useCallback((id: QariId) => updateSettings({ qariId: id }), [updateSettings])

  const updateProgress = useCallback((surah: number, ayah: number) => {
    setReadingProgress(surah, ayah)
    setProgress({ surah, ayah, updatedAt: new Date().toISOString() })
  }, [])

  useEffect(() => {
    if (settings.theme !== themeApi.theme) {
      themeApi.setTheme(settings.theme)
    }
  }, []) // eslint-disable-line

  const themeValue = useMemo(() => themeApi, [themeApi])
  const bookmarkValue = useMemo(
    () => ({ bookmarks, add: addBm, remove: removeBm, has: hasBm, refresh: refreshBookmarks }),
    [bookmarks, addBm, removeBm, hasBm, refreshBookmarks]
  )
  const settingsValue = useMemo(
    () => ({ settings, update: updateSettings, setQari }),
    [settings, updateSettings, setQari]
  )
  const progressValue = useMemo(
    () => ({ progress, update: updateProgress }),
    [progress, updateProgress]
  )

  return (
    <ThemeContext.Provider value={themeValue}>
      <SettingsContext.Provider value={settingsValue}>
        <BookmarkContext.Provider value={bookmarkValue}>
          <ProgressContext.Provider value={progressValue}>
            {children}
          </ProgressContext.Provider>
        </BookmarkContext.Provider>
      </SettingsContext.Provider>
    </ThemeContext.Provider>
  )
}
