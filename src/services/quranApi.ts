import type {
  ApiResponse,
  SurahSummary,
  SurahDetail,
  TafsirSurah,
} from '@/types/quran'

const BASE_URL = 'https://equran.id/api/v2'
const TIMEOUT_MS = 15000
const MAX_RETRIES = 2

const cache = new Map<string, { data: unknown; ts: number }>()
const CACHE_TTL = 1000 * 60 * 30

function isValidSurahId(id: number): boolean {
  return Number.isInteger(id) && id >= 1 && id <= 114
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  retries = MAX_RETRIES
): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(options.headers || {}),
      },
    })
    clearTimeout(timer)

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }
    return res
  } catch (err) {
    clearTimeout(timer)
    if (retries > 0 && (err as Error).name !== 'AbortError') {
      await new Promise((r) => setTimeout(r, 800))
      return fetchWithTimeout(url, options, retries - 1)
    }
    throw err
  }
}

async function getCachedOrFetch<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.ts < CACHE_TTL) {
    return hit.data as T
  }
  const data = await fetcher()
  cache.set(key, { data, ts: Date.now() })
  return data
}

export async function getAllSurahs(): Promise<SurahSummary[]> {
  return getCachedOrFetch('surah-list', async () => {
    const res = await fetchWithTimeout(`${BASE_URL}/surat`)
    const json: ApiResponse<SurahSummary[]> = await res.json()
    if (json.code !== 200 || !Array.isArray(json.data)) {
      throw new Error(json.message || 'Gagal memuat daftar surat')
    }
    return json.data
  })
}

export async function getSurah(id: number): Promise<SurahDetail> {
  if (!isValidSurahId(id)) {
    throw new Error('Nomor surat harus antara 1–114')
  }
  return getCachedOrFetch(`surah-${id}`, async () => {
    const res = await fetchWithTimeout(`${BASE_URL}/surat/${id}`)
    const json: ApiResponse<SurahDetail> = await res.json()
    if (json.code !== 200 || !json.data) {
      throw new Error(json.message || `Gagal memuat surat ${id}`)
    }
    return json.data
  })
}

export async function getTafsir(id: number): Promise<TafsirSurah> {
  if (!isValidSurahId(id)) {
    throw new Error('Nomor surat harus antara 1–114')
  }
  return getCachedOrFetch(`tafsir-${id}`, async () => {
    const res = await fetchWithTimeout(`${BASE_URL}/tafsir/${id}`)
    const json: ApiResponse<TafsirSurah> = await res.json()
    if (json.code !== 200 || !json.data) {
      throw new Error(json.message || `Gagal memuat tafsir surat ${id}`)
    }
    return json.data
  })
}

export function clearApiCache() {
  cache.clear()
}
