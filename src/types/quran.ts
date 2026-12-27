/** EQuran.id API v2 Types — mapped from actual responses */

export type QariId = '01' | '02' | '03' | '04' | '05' | '06'

export const QARI_LIST: Record<QariId, string> = {
  '01': 'Abdullah Al-Juhany',
  '02': 'Abdul Muhsin Al-Qasim',
  '03': 'Abdurrahman As-Sudais',
  '04': 'Ibrahim Al-Dossari',
  '05': 'Misyari Rasyid Al-Afasy',
  '06': 'Yasser Al-Dosari',
}

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface SurahSummary {
  nomor: number
  nama: string
  namaLatin: string
  jumlahAyat: number
  tempatTurun: string
  arti: string
  deskripsi: string
  audioFull: Record<QariId, string>
}

export interface Ayat {
  nomorAyat: number
  teksArab: string
  teksLatin: string
  teksIndonesia: string
  audio: Record<QariId, string>
}

export interface SurahDetail extends SurahSummary {
  ayat: Ayat[]
}

export interface TafsirAyat {
  ayat: number
  tafsir: string
}

export interface TafsirSurah {
  nomor: number
  nama: string
  namaLatin: string
  jumlahAyat: number
  tempatTurun: string
  arti: string
  deskripsi: string
  tafsir: TafsirAyat[]
}

/** Local storage structures */
export interface Bookmark {
  id: string
  surah: number
  ayah: number
  surahName?: string
  note?: string
  createdAt: string
  updatedAt: string
}

export interface ReadingProgress {
  surah: number
  ayah: number
  updatedAt: string
}

export interface ReaderSettings {
  arabicFontSize: number
  translationFontSize: number
  lineHeight: number
  showLatin: boolean
  showTranslation: boolean
  qariId: QariId
  theme: 'light' | 'dark' | 'system'
}

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  arabicFontSize: 28,
  translationFontSize: 16,
  lineHeight: 1.8,
  showLatin: true,
  showTranslation: true,
  qariId: '05',
  theme: 'system',
}
