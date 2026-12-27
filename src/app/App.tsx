import { RouterProvider } from 'react-router-dom'
import { Providers } from './providers'
import { router } from './router'
import { AudioProvider } from '@/components/audio/AudioProvider'

export default function App() {
  return (
    <Providers>
      <AudioProvider>
        <RouterProvider router={router} />
      </AudioProvider>
    </Providers>
  )
}
