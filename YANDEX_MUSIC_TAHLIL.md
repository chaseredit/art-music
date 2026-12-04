# music.yandex.uz — to'liq tahlil (2026-12-04)

Mo'ljal: desktop 1440×900. Hamma o'lchamlar sayt DOM'idan olingan.

## 1. Umumiy layout (3 ustun + pastki player)

```
┌──────┬───────────────────────────────┬────────────┐
│ Nav  │  Main content (scroll)        │  O'ng      │
│ 72px │  flex:1, radius 16, #121212   │  panel     │
│      │                               │  348px     │
│      │                               │  radius 16 │
├──────┴───────────────────────────────┴────────────┤
│  Player bar — 80px, radius 12, #141414             │
└────────────────────────────────────────────────────┘
```

- Sahifa foni: `#000`. Bloklar orasidagi bo'shliq ≈ 12px, tashqi chet 8–12px.
- Main: `x=92`, `w=976`, `h=784`, `radius 16px`, `bg #121212`. Ichki scroll faqat main ichida (sahifa o'zi scroll bo'lmaydi).
- O'ng panel (Yandex'da reklama) — 348px, `#121212`, radius 16. Biz uni "Hozir ijro" / "Navbat" / tavsiyalar paneli qilib ishlatsak bo'ladi.
- Player bar — main va o'ng panel kengligida (x=92 dan), `h=80`, `radius 12`, `bg #141414`.

## 2. Chap navbar (72px)

Yuqoridan pastga, faqat ikonkalar (24px), vertikal:
1. Logo — sariq "yulduz/portlash" (`#ff0`)
2. Qidiruv (lupa) → `/search`
3. Musiqa (nota) → `/` (aktiv — oq, qolganlari `rgba(255,255,255,.5)`)
4. Kitoblar va podkastlar → `/non-music`
5. Pastda — profil avatari (aylana, 32px)

Aktiv punkt yonida animatsiyali chiziq bor (`NavbarDesktopAnimatedBar`). Pin qilingan pleylistlar ro'yxati (`PinsList`) ham shu yerda chiqadi.

## 3. Bosh sahifa (`MainPage`) bloklari

1. **"Моя волна" (My Vibe) hero** — 950×504. Markazda katta animatsiyali rang-barang "blob" (sariq/pushti/binafsha, blur, sekin harakat — canvas/WebGL). Ustida: ▶ "Моя волна" (katta, bold), 2 qator tavsif, sariq "Войти" tugmasi (327×62, radius 100px).
2. **"Подборки музыки ›"** — 5 ta kategoriya kartasi (Зимняя, Настроения, Популярно в Узбекистане, Занятия, Жанры). Karta 164×164, ichida 98×98 rasm (radius 6) — orqasida qatlam-qatlam "stack" effekti, ostida nomi markazda.
3. **"Больше новой музыки ›"** — gorizontal karusel, pleylist kartalari: rasm 145×145, ostida nom (13px/500, `#e6e6e6`) va ♡ layklar soni (kulrang). Hover'da play tugmasi va "Закрепить" (pin).
4. **"Новые хиты ›"** + subtitle "Треки, которые покоряют чарты"
5. **"100 хитов ›"** + subtitle
6. **"Вечные хиты ›"** + subtitle
7. **Footer** — havolalar qatori (Правообладателям, Пользовательское соглашение, Справка...), kulrang kichik matn, © yil.

Blok sarlavhasi: `24px / 700`, `#e6e6e6`, yonida `›` strelka; subtitle `14px/500`, `rgba(255,255,255,.5)`. Karusel o'ng-chap strelkalari (`CarouselControls`).

## 4. Pleylist sahifasi (`/playlists/:id`)

- Yuqorida ◀ ▶ navigatsiya tugmalari (aylana, 32px).
- **Header** — fon muqova rangidan olingan gradient (masalan binafsha → qora). Chapda muqova 204×204 (radius ~8), o'ngda:
  - "Плейлист" (kichik kulrang label)
  - Sarlavha — juda katta, bold (h1)
  - "На обложке: ...", tavsif, "obnovlen segodnya"
  - Tugmalar: sariq **"▶ Слушать"** (40px, pad 10/20, radius 100) · "♡ 152 303" (kulrang pill) · pin (aylana) · "…" (aylana)
- **"Поиск трека"** input — to'liq kenglikda, radius 100, chegarasi kulrang.
- **Trek qatori** — h=56, pad 0 8px, radius 6, hover fon `rgba(255,255,255,.08)`:
  `[40×40 muqova] [Nomi #e6e6e6 14px / Ijrochi .5 oq 14px] ...... [♡] [03:16]`
  Ijro etilayotgan trekda muqova ustida sariq "equalizer" animatsiyasi (`PlayingAnimation`).
- Pastda "Похожие плейлисты" karuseli.

## 5. Player bar

Bo'sh holat: markazda boshqaruvlar. Trek ijro etilganda:
- **Chap**: 48×48 muqova · Nomi (oq) + ijrochi (kulrang) · "…"
- **Markaz**: ♡ · 🔀 shuffle · ⏮ · **⏯ (sariq aylana 40px, `#ff0`, ikonka qora)** · ⏭ · 🔁 repeat · 🚫 "не нравится"
- **O'ng**: matn (lyrics) · navbat · ekvalayzer/sozlamalar · ovoz (slider hover'da)
- Progress — butun player bar foni bo'ylab yupqa chiziq (`ChangeTimecodeBackground`), vaqt kodi bilan.

Login qilmaganda: player ustida popover "Войдите в аккаунт, чтобы послушать трек полностью" + sariq "Войти".

## 6. Qidiruv sahifasi (`/search`)

- Yuqorida to'liq kenglikdagi qidiruv input (radius 100, lupa ikonka, placeholder "Трек, альбом, исполнитель").
- "Подборки" — katta kartalar grid'i (≈250×180, bg `#1f1f1f`-ga yaqin, radius 12): sarlavha tepada markazda, pastda bir-birining ustiga qo'yilgan 2–3 muqova.

## 7. Kitoblar va podkastlar (`/non-music`)

- Sarlavha "Книги и подкасты"
- Pill-tablar: ikonka + "Книги / Хиты и классика", "Подкасты / Люди и их истории"
- "Чарт аудиокниг ›" karusel (portret muqovalar ~145×190), nom + muallif + ♡ soni
- Promo banner bloki

## 8. Mobil

Mobil brauzerda sayt to'liq ishlamaydi — ilovani yuklab olish/Plus obunasi landingi chiqadi (gradient tugma `#ff5c4d → #eb469f → #8341ef → #3f68f9`). Biz uchun: mobil versiyani o'zimiz qilishimiz kerak (pastki tab-bar + mini-player).

## 9. Dizayn tokenlari (dark theme)

| Token | Qiymat |
|---|---|
| Sahifa foni | `#000` |
| Kontent foni | `#121212` |
| Player foni | `#141414` |
| Popover / menu | `#1a1a1a`, `rgba(26,26,26,.7)` + blur |
| Asosiy aksent (tugmalar, play) | `#ff0` (hover `#dada0b`, pressed `#ffff80`) — matn ustida `#000` |
| Ikkilamchi tugma foni | `rgba(255,255,255,.08)` (hover `.12`, pressed `.24`) |
| Asosiy matn | `#e6e6e6` |
| Ikkilamchi matn / ikonka | `rgba(255,255,255,.5)` |
| O'chirilgan | `#4d4d4d`, `#333` |
| Outline | `#333` / hover `#4d4d4d` |
| Plus gradient | `linear-gradient(90deg,#ff5c4d,#eb469f 30%,#8341ef 75%,#3f68f9)` |
| Shimmer (skeleton) | `linear-gradient(90deg,rgba(41,41,41,.5) 40%,rgba(94,94,94,.3) 50%,rgba(41,41,41,.5) 60%)` |
| Soyalar | `rgba(0,0,0,.08 … .64)` (xxs → xxxl) |

**Radiuslar**: katta panel 16 · player 12 · kategoriya kartasi 8 · kichik rasm/trek qatori 6 · tugmalar 100px (pill) yoki 50% (aylana).

**Shrift**: "YS Text" (Yandex Sans). Muqobil: **Inter** yoki **Manrope** (Google Fonts). Asosiy o'lchamlar: 24/700 (blok sarlavhasi), 22–48/700 (sahifa sarlavhasi), 14/400 (asosiy), 13/500 (karta nomi, tugmalar).

## 10. Holatlar va animatsiyalar

- Skeleton shimmer — kontent yuklanguncha kulrang bloklar.
- Karta hover — rasm ustida play tugmasi paydo bo'ladi.
- Trek qatori hover — fon `rgba(255,255,255,.08)`, raqam o'rniga play.
- "Моя волна" blob — doimiy sekin morfing animatsiya.
- Navbar aktiv chiziq animatsiyasi.

## 11. Bizning sayt uchun komponentlar ro'yxati

`AppLayout` · `Sidebar` · `RightPanel` · `PlayerBar` (audio engine, navbat, shuffle/repeat, volume, progress) · `VibeHero` · `CategoryCard` · `PlaylistCard` · `Carousel` + `BlockHeader` · `TrackRow` + `PlayingAnimation` · `PageHeader` (gradient muqovadan) · `SearchInput` · `Skeleton` · `Footer` · mobil `BottomTabBar` + `MiniPlayer`.

Sahifalar: `/` · `/search` · `/playlist/:id` · `/album/:id` · `/artist/:id` · `/library` (sevimlilar) · `/podcasts`.
