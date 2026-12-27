# Al-Qur'an Digital

Aplikasi web Al-Qur'an Digital premium, mobile-first, PWA, menggunakan **React + TypeScript + Vite**, desain berbasis **Thicket UI CSS/utilities**, data dari **EQuran.id API v2**.

## Fitur inti

- Daftar 114 surat + pencarian
- Reader ayat (Arab, Latin, terjemahan Indonesia)
- Global audio player (6 qari)
- Bookmark + reading progress (LocalStorage)
- Light / Dark / System theme
- Tafsir per surat
- Bottom navigation mobile
- PWA (manifest + service worker via vite-plugin-pwa)
- Lazy-loaded pages + API cache

## Instalasi

```bash
cd al-quran-digital
npm install
npm run dev
```

Buka http://localhost:5173

## Scripts

| Perintah | Keterangan |
|----------|------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run preview` | Preview production build |

## API

Base: `https://equran.id/api/v2`

- `GET /surat` — daftar surat
- `GET /surat/{id}` — detail + ayat
- `GET /tafsir/{id}` — tafsir

## Catatan Thicket UI

Thicket UI menyediakan **CSS + utility classes + design tokens** (bukan komponen React). Aplikasi mengimpor `thicket-ui/css` dan menerapkan token/utility-nya bersama custom design system Islamic (emerald + gold).

## Lisensi

MIT — data Al-Qur'an dari Kementerian Agama RI via EQuran.id.
