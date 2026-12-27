import { useSettings, useThemeContext } from '@/app/providers'
import { QARI_LIST, type QariId } from '@/types/quran'

export default function SettingsPage() {
  const { settings, update, setQari } = useSettings()
  const { theme, setTheme } = useThemeContext()

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <h1 className="text-xl font-semibold">Pengaturan</h1>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)]">Tema</h2>
        <div className="mt-3 flex gap-2">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTheme(t)
                update({ theme: t })
              }}
              className={[
                'rounded-xl px-4 py-2 text-sm font-medium capitalize transition',
                theme === t
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface-2)] text-[var(--color-text)]',
              ].join(' ')}
            >
              {t === 'system' ? 'Sistem' : t === 'light' ? 'Terang' : 'Gelap'}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)]">Ukuran teks</h2>
        <label className="mt-3 block text-sm">
          Arab ({settings.arabicFontSize}px)
          <input
            type="range"
            min={20}
            max={48}
            value={settings.arabicFontSize}
            onChange={(e) => update({ arabicFontSize: Number(e.target.value) })}
            className="mt-1 w-full accent-[var(--color-primary)]"
          />
        </label>
        <label className="mt-3 block text-sm">
          Terjemahan ({settings.translationFontSize}px)
          <input
            type="range"
            min={12}
            max={24}
            value={settings.translationFontSize}
            onChange={(e) => update({ translationFontSize: Number(e.target.value) })}
            className="mt-1 w-full accent-[var(--color-primary)]"
          />
        </label>
        <label className="mt-3 block text-sm">
          Line height ({settings.lineHeight.toFixed(1)})
          <input
            type="range"
            min={1.4}
            max={2.6}
            step={0.1}
            value={settings.lineHeight}
            onChange={(e) => update({ lineHeight: Number(e.target.value) })}
            className="mt-1 w-full accent-[var(--color-primary)]"
          />
        </label>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)]">Tampilan ayat</h2>
        <div className="mt-3 space-y-3">
          <label className="flex items-center justify-between text-sm">
            Tampilkan Latin
            <input
              type="checkbox"
              checked={settings.showLatin}
              onChange={(e) => update({ showLatin: e.target.checked })}
              className="h-5 w-5 accent-[var(--color-primary)]"
            />
          </label>
          <label className="flex items-center justify-between text-sm">
            Tampilkan Terjemahan
            <input
              type="checkbox"
              checked={settings.showTranslation}
              onChange={(e) => update({ showTranslation: e.target.checked })}
              className="h-5 w-5 accent-[var(--color-primary)]"
            />
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h2 className="text-sm font-semibold text-[var(--color-text-muted)]">Qari default</h2>
        <div className="mt-3 space-y-1">
          {(Object.entries(QARI_LIST) as [QariId, string][]).map(([id, name]) => (
            <label
              key={id}
              className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 hover:bg-[var(--color-surface-2)]"
            >
              <input
                type="radio"
                name="qari"
                checked={settings.qariId === id}
                onChange={() => setQari(id)}
                className="accent-[var(--color-primary)]"
              />
              <span className="text-sm">{name}</span>
            </label>
          ))}
        </div>
      </section>
    </div>
  )
}
