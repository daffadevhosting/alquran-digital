import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { BottomNav } from '@/components/navigation/BottomNav'
import { GlobalAudioPlayer } from '@/components/audio/GlobalAudioPlayer'

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg)]">
      <Header />
      <main className="flex-1 pb-24 md:pb-8">
        <Outlet />
      </main>
      <GlobalAudioPlayer />
      <BottomNav />
    </div>
  )
}
