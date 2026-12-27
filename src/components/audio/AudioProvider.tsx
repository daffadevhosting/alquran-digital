import {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import type { QariId } from '@/types/quran'
import { useSettings } from '@/app/providers'

interface AudioTrack {
  surah: number
  ayah: number
  url: string
  surahName?: string
}

interface AudioContextValue {
  isPlaying: boolean
  current: AudioTrack | null
  progress: number
  duration: number
  playAyah: (track: AudioTrack) => void
  playSurah: (urls: string[], surah: number, startAyah?: number) => void
  pause: () => void
  resume: () => void
  stop: () => void
  seek: (time: number) => void
  next: () => void
  prev: () => void
  setVolume: (v: number) => void
  volume: number
  repeatMode: 'none' | 'ayah' | 'surah'
  setRepeatMode: (m: 'none' | 'ayah' | 'surah') => void
}

const AudioContext = createContext<AudioContextValue | null>(null)

export function useAudio() {
  const ctx = useContext(AudioContext)
  if (!ctx) throw new Error('useAudio must be used within AudioProvider')
  return ctx
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const queueRef = useRef<AudioTrack[]>([])
  const indexRef = useRef(0)

  const [isPlaying, setIsPlaying] = useState(false)
  const [current, setCurrent] = useState<AudioTrack | null>(null)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(1)
  const [repeatMode, setRepeatMode] = useState<'none' | 'ayah' | 'surah'>('none')

  const { settings } = useSettings()

  useEffect(() => {
    const el = new Audio()
    el.preload = 'metadata'
    audioRef.current = el

    const onTime = () => setProgress(el.currentTime)
    const onMeta = () => setDuration(el.duration || 0)
    const onEnded = () => {
      if (repeatMode === 'ayah' && current) {
        el.currentTime = 0
        el.play().catch(() => {})
        return
      }
      if (indexRef.current < queueRef.current.length - 1) {
        indexRef.current += 1
        const nextTrack = queueRef.current[indexRef.current]
        setCurrent(nextTrack)
        el.src = nextTrack.url
        el.play().catch(() => setIsPlaying(false))
      } else if (repeatMode === 'surah' && queueRef.current.length > 0) {
        indexRef.current = 0
        const first = queueRef.current[0]
        setCurrent(first)
        el.src = first.url
        el.play().catch(() => setIsPlaying(false))
      } else {
        setIsPlaying(false)
      }
    }
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onError = () => {
      setIsPlaying(false)
      console.warn('Audio error', el.error)
    }

    el.addEventListener('timeupdate', onTime)
    el.addEventListener('loadedmetadata', onMeta)
    el.addEventListener('ended', onEnded)
    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)
    el.addEventListener('error', onError)

    return () => {
      el.pause()
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('loadedmetadata', onMeta)
      el.removeEventListener('ended', onEnded)
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
      el.removeEventListener('error', onError)
      audioRef.current = null
    }
  }, [repeatMode, current])

  const playAyah = useCallback((track: AudioTrack) => {
    const el = audioRef.current
    if (!el) return
    queueRef.current = [track]
    indexRef.current = 0
    setCurrent(track)
    el.src = track.url
    el.play().catch(() => setIsPlaying(false))
  }, [])

  const playSurah = useCallback((urls: string[], surah: number, startAyah = 1) => {
    const el = audioRef.current
    if (!el || urls.length === 0) return
    const tracks: AudioTrack[] = urls.map((url, i) => ({
      surah,
      ayah: i + 1,
      url,
    }))
    queueRef.current = tracks
    const startIdx = Math.max(0, startAyah - 1)
    indexRef.current = startIdx
    const track = tracks[startIdx]
    setCurrent(track)
    el.src = track.url
    el.play().catch(() => setIsPlaying(false))
  }, [])

  const pause = useCallback(() => audioRef.current?.pause(), [])
  const resume = useCallback(() => audioRef.current?.play().catch(() => {}), [])
  const stop = useCallback(() => {
    const el = audioRef.current
    if (!el) return
    el.pause()
    el.currentTime = 0
    setIsPlaying(false)
    setCurrent(null)
    queueRef.current = []
  }, [])

  const seek = useCallback((time: number) => {
    if (audioRef.current) audioRef.current.currentTime = time
  }, [])

  const next = useCallback(() => {
    if (indexRef.current < queueRef.current.length - 1) {
      indexRef.current += 1
      const t = queueRef.current[indexRef.current]
      setCurrent(t)
      if (audioRef.current) {
        audioRef.current.src = t.url
        audioRef.current.play().catch(() => {})
      }
    }
  }, [])

  const prev = useCallback(() => {
    if (indexRef.current > 0) {
      indexRef.current -= 1
      const t = queueRef.current[indexRef.current]
      setCurrent(t)
      if (audioRef.current) {
        audioRef.current.src = t.url
        audioRef.current.play().catch(() => {})
      }
    }
  }, [])

  const setVolume = useCallback((v: number) => {
    const vol = Math.max(0, Math.min(1, v))
    setVolumeState(vol)
    if (audioRef.current) audioRef.current.volume = vol
  }, [])

  const value: AudioContextValue = {
    isPlaying,
    current,
    progress,
    duration,
    playAyah,
    playSurah,
    pause,
    resume,
    stop,
    seek,
    next,
    prev,
    setVolume,
    volume,
    repeatMode,
    setRepeatMode,
  }

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
}
