# Art Music

Art Music leybli sayti va musiqa platformasi (Yandex Music tuzilmasi + binafsha glow dizayn). React 18 + Vite + React Router.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # dist/ — serverga joylash uchun
```

## Logo

Oq rangli, shaffof fonli logoni `public/logo.png` ga qo'ying — sidebar va footerda avtomatik chiqadi.
Fayl bo'lmasa vaqtinchalik `public/logo.svg` + "ArtMusic" yozuvi ko'rsatiladi.

## Tuzilma

| Joy | Nima |
|---|---|
| `src/data/catalog.js` | Katalog: public/music qo'shiqlari + avtomatik pleylistlar |
| `src/data/api.js` | Ma'lumot olish funksiyalari — sahifalar faqat shularni ishlatadi |
| `src/player/PlayerContext.jsx` | Audio player: navbat, shuffle, repeat, ovoz, sevimlilar (localStorage) |
| `src/components/` | Layout, Sidebar, PlayerBar (+ mobil player), RightPanel, kartalar, trek ro'yxati |
| `src/pages/` | Bosh sahifa, Qidiruv, Albom, Pleylist, Janr, Ijodkor, Ijodkorlar, Janrlar, Kutubxona, Barcha treklar, Biz haqimizda |
| `src/styles/app.css` | Barcha stillar va dizayn tokenlari (`:root`) |

## Musiqa qo'shish

1. Audio fayllarni (`.m4a`, `.mp3`, ...) `public/music/` papkasiga tashlang.
2. `npm run music` — `src/data/music.json` yangilanadi (davomiylik .m4a dan avtomatik o'qiladi).
3. `music.json` da har bir qo'shiqning `title`, `artist` (bir nechta bo'lsa vergul bilan), `genre` ni to'g'rilang.
   Qayta `npm run music` qilganda qo'lda yozilganlar saqlanib qoladi.

Bu qo'shiqlar bosh sahifada "Art Music tanlovi" bo'limida va chartlarda chiqadi.
Saytda faqat haqiqiy qo'shiqlar bor: shu papkadagilar va ijodkorlar akkaunt orqali yuklaganlari. Pleylistlar va chartlar ulardan avtomatik tuziladi.

## Ritmga qarab harakatlanadigan glow

Bosh sahifadagi "Art Mix" bloki ijro etilayotgan qo'shiqning bass, o'rta va baland chastotalariga
qarab porlaydi (`src/player/analyser.js`, `src/player/useAudioReactive.js`).

Brauzer audioni faqat quyidagi holatlarda tahlil qila oladi:

- fayllar saytning o'z domenidan berilsa (masalan, `/music/...`), **yoki**
- boshqa serverdan (CDN) berilsa-yu, u `Access-Control-Allow-Origin` sarlavhasini yuborsa.
  Bu holda `.env` faylga `VITE_AUDIO_CORS=true` yozing.

`public/music` dagi fayllar o'z domenimizdan beriladi — tahlil har doim ishlaydi.
Aks holda glow sun'iy ritmda "nafas oladi". Pauzada ham glow sekin harakatlanib turadi.
