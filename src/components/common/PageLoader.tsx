export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
      <p className="text-sm text-[var(--color-text-muted)]">Memuat…</p>
    </div>
  )
}
