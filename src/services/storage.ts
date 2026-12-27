import type { Bookmark, ReadingProgress, ReaderSettings } from '@/types/quran'
import { DEFAULT_READER_SETTINGS } from '@/types/quran'

const KEYS = {
  bookmarks: 'aqd_bookmarks',
  progress: 'aqd_reading_progress',
  settings: 'aqd_reader_settings',
} as const

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function getBookmarks(): Bookmark[] {
  return safeParse(localStorage.getItem(KEYS.bookmarks), [])
}

export function saveBookmarks(list: Bookmark[]) {
  localStorage.setItem(KEYS.bookmarks, JSON.stringify(list))
}

export function addBookmark(bm: Omit<Bookmark, 'id' | 'createdAt' | 'updatedAt'>): Bookmark {
  const list = getBookmarks()
  const id = `${bm.surah}-${bm.ayah}`
  const existing = list.find((b) => b.id === id)
  const now = new Date().toISOString()

  if (existing) {
    const updated = { ...existing, ...bm, note: bm.note ?? existing.note, updatedAt: now }
    saveBookmarks(list.map((b) => (b.id === id ? updated : b)))
    return updated
  }

  const newBm: Bookmark = {
    ...bm,
    id,
    createdAt: now,
    updatedAt: now,
  }
  saveBookmarks([newBm, ...list])
  return newBm
}

export function removeBookmark(surah: number, ayah: number) {
  const id = `${surah}-${ayah}`
  saveBookmarks(getBookmarks().filter((b) => b.id !== id))
}

export function isBookmarked(surah: number, ayah: number): boolean {
  return getBookmarks().some((b) => b.id === `${surah}-${ayah}`)
}

export function getReadingProgress(): ReadingProgress | null {
  return safeParse(localStorage.getItem(KEYS.progress), null)
}

export function setReadingProgress(surah: number, ayah: number) {
  const progress: ReadingProgress = {
    surah,
    ayah,
    updatedAt: new Date().toISOString(),
  }
  localStorage.setItem(KEYS.progress, JSON.stringify(progress))
}

export function getReaderSettings(): ReaderSettings {
  return {
    ...DEFAULT_READER_SETTINGS,
    ...safeParse(localStorage.getItem(KEYS.settings), {}),
  }
}

export function saveReaderSettings(settings: Partial<ReaderSettings>) {
  const current = getReaderSettings()
  const next = { ...current, ...settings }
  localStorage.setItem(KEYS.settings, JSON.stringify(next))
  return next
}
