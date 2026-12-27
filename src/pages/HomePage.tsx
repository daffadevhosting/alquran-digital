import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Bookmark, Search, ArrowRight } from 'lucide-react'
import { getAllSurahs } from '@/services/quranApi'
import type { SurahSummary } from '@/types/quran'
import { useProgress } from '@/app/providers'

export default function HomePage() {
  const [surahs, setSurahs] = useState<SurahSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { progress } = useProgress()

  useEffect(() => {
    getAllSurahs()
      .then(setSurahs)
      .catch((e) => setError(e.message || 'Gagal memuat data'))
      .finally(() => setLoading(false))
  }, [])

  const featured = surahs[0]

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-8">
      <section className="rounded-2xl bg-[var(--color-primary-dark)] px-5 py-6 text-white shadow-md">
        <p className="text-sm font-medium text-emerald-200">Assalamu'alaikum</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">
          Selamat datang di Al-Qur'an Digital
        </h1>
        {featured && (
          <div className="mt-4 rounded-xl bg-white/10 p-4 backdrop-blur-sm">
            <p className="text-xs text-emerald-100">Ayat pilihan</p>
            <p className="mt-2 arabic text-2xl leading-loose" dir="rtl">
              بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
            </p>
            <p className="mt-2 text-sm text-emerald-50">
              Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang.
            </p>
            <Link
              to="/surah/1"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[var(--color-primary-dark)] no-underline shadow-sm transition hover:bg-emerald-50"
            >
              Mulai membaca
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>

      {progress && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-[var(--color-text-muted)]">Lanjutkan membaca</h2>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <p className="font-medium">Surah {progress.surah}</p>
              <p className="text-sm text-[var(--color-text-muted)]">Ayat {progress.ayah}</p>
            </div>
            <Link
              to={`/surah/${progress.surah}/${progress.ayah}`}
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white no-underline"
            >
              Lanjutkan
            </Link>
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          Akses cepat
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { to: '/surah', label: 'Daftar Surah', icon: BookOpen },
            { to: '/bookmarks', label: 'Bookmark', icon: Bookmark },
            { to: '/search', label: 'Cari Ayat', icon: Search },
            { to: progress ? `/surah/${progress.surah}` : '/surah/1', label: 'Terakhir', icon: ArrowRight },
          ].map(({ to, label, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center no-underline shadow-sm transition hover:border-[var(--color-primary)] hover:shadow-md"
            >
              <Icon className="h-6 w-6 text-[var(--color-primary)]" />
              <span className="text-xs font-medium text-[var(--color-text)]">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Daftar Surah
          </h2>
          <Link to="/surah" className="text-sm font-medium text-[var(--color-primary)] no-underline">
            Lihat semua
          </Link>
        </div>

        {loading && (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-16 w-full" />
            ))}
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && (
          <ul className="space-y-2">
            {surahs.slice(0, 8).map((s) => (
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
                      <p className="font-medium text-[var(--color-text)]">{s.namaLatin}</p>
                      <p className="arabic text-lg text-[var(--color-text)]" dir="rtl">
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
          </ul>
        )}
      </section>
    </div>
  )
}
