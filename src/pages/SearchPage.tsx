import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getAllSurahs } from '@/services/quranApi'
import type { SurahSummary } from '@/types/quran'

export default function SearchPage() {
  const [surahs, setSurahs] = useState<SurahSummary[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllSurahs()
      .then(setSurahs)
      .finally(() => setLoading(false))
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q || q.length < 2) return []
    return surahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(q) ||
        s.nama.includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.nomor) === q ||
        s.deskripsi.toLowerCase().includes(q)
    )
  }, [surahs, query])

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-xl font-semibold">Cari</h1>
      <div className="relative mt-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
        <input
          type="search"
          placeholder="Cari nama surah, arti, atau nomor…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-10 pr-4 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20"
          autoFocus
        />
      </div>

      {loading && <p className="mt-6 text-center text-sm text-[var(--color-text-muted)]">Memuat…</p>}

      {!loading && query.length >= 2 && (
        <ul className="mt-4 space-y-2">
          {results.map((s) => (
            <li key={s.nomor}>
              <Link
                to={`/surah/${s.nomor}`}
                className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 no-underline"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary-50)] text-sm font-bold text-[var(--color-primary-dark)]">
                  {s.nomor}
                </span>
                <div>
                  <p className="font-medium">{s.namaLatin}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{s.arti}</p>
                </div>
              </Link>
            </li>
          ))}
          {results.length === 0 && (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              Tidak ditemukan hasil untuk “{query}”
            </p>
          )}
        </ul>
      )}
    </div>
  )
}
