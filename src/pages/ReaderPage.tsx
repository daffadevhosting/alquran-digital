import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Copy,
  Share2,
} from 'lucide-react'
import { getSurah } from '@/services/quranApi'
import type { SurahDetail, QariId } from '@/types/quran'
import { useSettings, useBookmarks, useProgress } from '@/app/providers'
import { useAudio } from '@/components/audio/AudioProvider'
import { QARI_LIST } from '@/types/quran'

export default function ReaderPage() {
  const { id, ayah: ayahParam } = useParams<{ id: string; ayah?: string }>()
  const surahId = Number(id)
  const targetAyah = ayahParam ? Number(ayahParam) : undefined

  const [surah, setSurah] = useState<SurahDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { settings } = useSettings()
  const { has, add, remove } = useBookmarks()
  const { update: updateProgress } = useProgress()
  const { playAyah, playSurah, current } = useAudio()

  const ayahRefs = useRef<Map<number, HTMLElement>>(new Map())

  useEffect(() => {
    if (!surahId || surahId < 1 || surahId > 114) {
      setError('Nomor surat tidak valid')
      setLoading(false)
      return
    }
    setLoading(true)
    getSurah(surahId)
      .then((data) => {
        setSurah(data)
        if (targetAyah) updateProgress(surahId, targetAyah)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [surahId, targetAyah, updateProgress])

  useEffect(() => {
    if (!targetAyah || !surah) return
    const el = ayahRefs.current.get(targetAyah)
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300)
  }, [targetAyah, surah])

  useEffect(() => {
    if (current?.surah === surahId && current.ayah) {
      const el = ayahRefs.current.get(current.ayah)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      updateProgress(current.surah, current.ayah)
    }
  }, [current, surahId, updateProgress])

  const handlePlayAyah = (nomorAyat: number, audio: Record<QariId, string>) => {
    const url = audio[settings.qariId]
    if (url) playAyah({ surah: surahId, ayah: nomorAyat, url, surahName: surah?.namaLatin })
  }

  const handlePlayFull = () => {
    if (!surah) return
    const urls = surah.ayat.map((a) => a.audio[settings.qariId]).filter(Boolean)
    playSurah(urls, surahId, 1)
  }

  const handleCopy = async (ayat: SurahDetail['ayat'][0]) => {
    const text = `${ayat.teksArab}\n\n${ayat.teksLatin}\n\n${ayat.teksIndonesia}\n\n(QS. ${surah?.namaLatin}:${ayat.nomorAyat})`
    await navigator.clipboard.writeText(text)
  }

  const handleShare = async (ayat: SurahDetail['ayat'][0]) => {
    const text = `${ayat.teksArab}\n\n${ayat.teksIndonesia}\n\n(QS. ${surah?.namaLatin}:${ayat.nomorAyat})`
    if (navigator.share) {
      await navigator.share({ title: `QS. ${surah?.namaLatin}:${ayat.nomorAyat}`, text })
    } else {
      await navigator.clipboard.writeText(text)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <div className="skeleton h-24 w-full" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-32 w-full" />
        ))}
      </div>
    )
  }

  if (error || !surah) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-red-600">{error || 'Surat tidak ditemukan'}</p>
        <Link to="/surah" className="mt-4 inline-block text-[var(--color-primary)]">
          Kembali ke daftar
        </Link>
      </div>
    )
  }

  const showBismillah = surah.nomor !== 1 && surah.nomor !== 9

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="arabic text-3xl" dir="rtl">{surah.nama}</p>
            <h1 className="mt-1 text-xl font-semibold">
              {surah.nomor}. {surah.namaLatin}
            </h1>
            <p className="text-sm text-[var(--color-text-muted)]">
              {surah.arti} · {surah.jumlahAyat} ayat · {surah.tempatTurun}
            </p>
          </div>
          <button
            type="button"
            onClick={handlePlayFull}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-sm"
            aria-label="Putar seluruh surat"
          >
            <Play className="h-5 w-5 ml-0.5" />
          </button>
        </div>
        <p
          className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]"
          dangerouslySetInnerHTML={{ __html: surah.deskripsi }}
        />
        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
          Qari: {QARI_LIST[settings.qariId]}
        </p>
      </div>

      <div className="mb-4 flex items-center justify-between">
        {surah.nomor > 1 ? (
          <Link to={`/surah/${surah.nomor - 1}`} className="flex items-center gap-1 text-sm text-[var(--color-primary)] no-underline">
            <ChevronLeft className="h-4 w-4" /> Sebelumnya
          </Link>
        ) : (
          <span />
        )}
        {surah.nomor < 114 ? (
          <Link to={`/surah/${surah.nomor + 1}`} className="flex items-center gap-1 text-sm text-[var(--color-primary)] no-underline">
            Berikutnya <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span />
        )}
      </div>

      {showBismillah && (
        <p
          className="mb-6 text-center arabic text-2xl text-[var(--color-text)]"
          style={{ fontSize: settings.arabicFontSize }}
          dir="rtl"
        >
          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
        </p>
      )}

      <div className="space-y-4">
        {surah.ayat.map((ayat) => {
          const isActive = current?.surah === surahId && current?.ayah === ayat.nomorAyat
          const bookmarked = has(surahId, ayat.nomorAyat)

          return (
            <article
              key={ayat.nomorAyat}
              ref={(el) => {
                if (el) ayahRefs.current.set(ayat.nomorAyat, el)
              }}
              className={[
                'rounded-2xl border p-4 transition',
                isActive
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-50)] shadow-md'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)]',
              ].join(' ')}
              onClick={() => updateProgress(surahId, ayat.nomorAyat)}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                  {ayat.nomorAyat}
                </span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => handlePlayAyah(ayat.nomorAyat, ayat.audio)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-primary)]" aria-label={`Putar ayat ${ayat.nomorAyat}`}>
                    <Play className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => bookmarked ? remove(surahId, ayat.nomorAyat) : add(surahId, ayat.nomorAyat, surah.namaLatin)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-primary)]" aria-label={bookmarked ? 'Hapus bookmark' : 'Tambah bookmark'}>
                    {bookmarked ? <BookmarkCheck className="h-4 w-4 text-[var(--color-primary)]" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                  <Link to={`/surah/${surahId}/tafsir`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-primary)]" aria-label="Tafsir">
                    <BookOpen className="h-4 w-4" />
                  </Link>
                  <button type="button" onClick={() => handleCopy(ayat)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]" aria-label="Salin ayat">
                    <Copy className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => handleShare(ayat)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]" aria-label="Bagikan ayat">
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="arabic mb-3 text-[var(--color-text)]" style={{ fontSize: settings.arabicFontSize, lineHeight: settings.lineHeight }} dir="rtl">
                {ayat.teksArab}
              </p>

              {settings.showLatin && (
                <p className="mb-2 text-[var(--color-text-muted)] italic" style={{ fontSize: settings.translationFontSize * 0.9 }}>
                  {ayat.teksLatin}
                </p>
              )}

              {settings.showTranslation && (
                <p className="text-[var(--color-text)]" style={{ fontSize: settings.translationFontSize }}>
                  {ayat.teksIndonesia}
                </p>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
