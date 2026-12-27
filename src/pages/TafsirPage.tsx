import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getTafsir } from '@/services/quranApi'
import type { TafsirSurah } from '@/types/quran'

export default function TafsirPage() {
  const { id } = useParams<{ id: string }>()
  const surahId = Number(id)
  const [data, setData] = useState<TafsirSurah | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!surahId || surahId < 1 || surahId > 114) {
      setError('Nomor surat tidak valid')
      setLoading(false)
      return
    }
    getTafsir(surahId)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [surahId])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton h-24 w-full" />
        ))}
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-red-600">{error || 'Tafsir tidak ditemukan'}</p>
        <Link to={`/surah/${surahId}`} className="mt-4 inline-block text-[var(--color-primary)]">
          Kembali ke surat
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Link
        to={`/surah/${surahId}`}
        className="text-sm text-[var(--color-primary)] no-underline"
      >
        ← Kembali ke {data.namaLatin}
      </Link>
      <h1 className="mt-3 text-xl font-semibold">
        Tafsir · {data.namaLatin}
      </h1>
      <p className="text-sm text-[var(--color-text-muted)]">
        {data.arti} · {data.jumlahAyat} ayat
      </p>

      <div className="mt-6 space-y-4">
        {data.tafsir?.map((t) => (
          <article
            key={t.ayat}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--color-primary)] px-2 text-xs font-bold text-white">
              {t.ayat}
            </span>
            <div
              className="mt-3 prose prose-sm max-w-none text-[var(--color-text)] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: t.tafsir }}
            />
          </article>
        ))}
      </div>
    </div>
  )
}
