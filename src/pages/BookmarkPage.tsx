import { Link } from 'react-router-dom'
import { Bookmark, Trash2 } from 'lucide-react'
import { useBookmarks } from '@/app/providers'

export default function BookmarkPage() {
  const { bookmarks, remove } = useBookmarks()

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-xl font-semibold">Bookmark</h1>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        {bookmarks.length} ayat tersimpan
      </p>

      {bookmarks.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <Bookmark className="h-12 w-12 text-[var(--color-border)]" />
          <p className="text-[var(--color-text-muted)]">Belum ada bookmark</p>
          <Link
            to="/surah"
            className="mt-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white no-underline"
          >
            Mulai membaca
          </Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-2">
          {bookmarks.map((bm) => (
            <li
              key={bm.id}
              className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
            >
              <Link
                to={`/surah/${bm.surah}/${bm.ayah}`}
                className="min-w-0 flex-1 no-underline"
              >
                <p className="font-medium text-[var(--color-text)]">
                  {bm.surahName || `Surah ${bm.surah}`} · Ayat {bm.ayah}
                </p>
                {bm.note && (
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{bm.note}</p>
                )}
                <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                  {new Date(bm.updatedAt).toLocaleDateString('id-ID')}
                </p>
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Hapus bookmark ini?')) remove(bm.surah, bm.ayah)
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                aria-label="Hapus bookmark"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
