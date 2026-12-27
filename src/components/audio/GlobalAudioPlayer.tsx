import { Play, Pause, SkipBack, SkipForward, X } from 'lucide-react'
import { useAudio } from './AudioProvider'

export function GlobalAudioPlayer() {
  const {
    isPlaying,
    current,
    progress,
    duration,
    pause,
    resume,
    stop,
    next,
    prev,
    seek,
  } = useAudio()

  if (!current) return null

  const pct = duration > 0 ? (progress / duration) * 100 : 0

  return (
    <div className="fixed bottom-16 left-0 right-0 z-40 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 shadow-lg md:bottom-0 safe-bottom">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <button
          type="button"
          onClick={prev}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
          aria-label="Ayat sebelumnya"
        >
          <SkipBack className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={isPlaying ? pause : resume}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-sm"
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={next}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
          aria-label="Ayat berikutnya"
        >
          <SkipForward className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-[var(--color-text)]">
            Surah {current.surah} · Ayat {current.ayah}
          </p>
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={progress}
            onChange={(e) => seek(Number(e.target.value))}
            className="mt-1 h-1 w-full cursor-pointer appearance-none rounded-full bg-[var(--color-border)] accent-[var(--color-primary)]"
            aria-label="Progress audio"
          />
        </div>

        <button
          type="button"
          onClick={stop}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
          aria-label="Tutup player"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
