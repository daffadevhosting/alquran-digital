import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getAllSurahs } from '@/services/quranApi'
import type { SurahSummary } from '@/types/quran'

export default function SurahListPage() {
  const [surahs, setSurahs] = useState<SurahSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    getAllSurahs()
      .then(setSurahs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return surahs
    return surahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(q) ||
        s.nama.includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.nomor) === q
    )
  }, [surahs, query])

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-xl font-semibold">Daftar Surah</h1>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">114 surat Al-Qur'an</p>

      <div className="relative mt-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
        <input
          type="search"
          placeholder="Cari nama, nomor, atau arti…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20"
          aria-label="Cari surah"
        />
      </div>

      {loading && (
        <div className="mt-4 space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="skeleton h-16 w-full" />
          ))}
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
      )}

      {!loading && !error && (
        <ul className="mt-4 space-y-2">
          {filtered.map((s) => (
            <li key={s.nomor}>
              <Link
                to={`/surah/${s.nomor}`}
                className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 no-underline transition hover:border-[var(--color-primary)] hover:shadow-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-50)] text-sm font-bold text-[var(--color-primary-dark)]">
                  {s.nomor}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-medium">{s.namaLatin}</p>
                    <p className="arabic text-lg" dir="rtl">
                      {s.nama}
                    </p>
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {s.arti} · {s.jumlahAyat} ayat · {s.tempatTurun}
                  </p>
                </div>
              </Link>
            </li>
          ))}
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              Tidak ada surah yang cocok.
            </p>
          )}
        </ul>
      )}
    </div>
  )
}
