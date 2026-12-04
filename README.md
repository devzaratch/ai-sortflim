# MOVIES AI — เว็บละครสั้น AI แนวตั้ง

เว็บสตรีมมิ่งละครสั้น AI แนวตั้ง (vertical short drama) ภาษาไทย ธีมมืด-ส้มอำพัน
ผู้ใช้ดูตัวอย่างฟรีได้ และตอนใหม่บางตอนล็อกไว้สำหรับสมาชิก VIP

Production: https://ai-sortflim.vercel.app

## Tech Stack

| ส่วน | เทคโนโลยี |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router, Turbopack, Cache Components + Partial Prefetching) |
| UI | React 19.3 + TypeScript (strict) |
| Styling | Tailwind CSS v4 (`@import "tailwindcss"` + `@theme` ใน `app/globals.css`) |
| Backend / DB / Auth | Supabase (Postgres + Auth + RLS) เรียกผ่าน `@supabase/supabase-js` |
| Icons | lucide-react |
| PWA | `public/manifest.json` + `public/sw.js` (offline fallback) + ไอคอนจาก `scripts/generate-icons.mjs` |
| Test | Playwright E2E 10 เทสต์ (desktop + mobile 390px) รันด้วย `npm run test:e2e` |
| CI | GitHub Actions (`.github/workflows/ci.yml`): lint → typecheck → E2E → smoke production |

## โครงสร้างโปรเจค

```
app/
├─ layout.tsx                 # Root layout + metadata กลาง + manifest + SW register
├─ page.tsx                   # "/" หน้าแรก — Server Component (Hero/Top10/แนวต่าง ๆ จาก use cache)
├─ movies/
│  ├─ layout.tsx              # metadata ของ route
│  └─ page.tsx                # Server Component: กรอง/ค้น/เรียง/แบ่งหน้า 24 เรื่อง บน server (ตัวกรองอยู่ใน URL)
├─ title/[slug]/              # หน้ารายละเอียด + หน้าดูตอน แบบ canonical /title/<ชื่อเรื่อง>
├─ watch/page.tsx             # route เก่า /watch?movieId= → redirect ไป /title/<ชื่อ>/watch
├─ movie-detail/              # route เก่า (canonical คือ /title/[slug])
├─ offline/page.tsx           # หน้า fallback เมื่อออฟไลน์ (PWA)
├─ admin/ upload/ login/ forgot-password/ update-password/
├─ privacy-policy/ terms-of-service/ dmca/
├─ api/health/route.ts        # health check (uptime monitor) — เช็ค Supabase + views
├─ api/vip/activate/route.ts  # endpoint จำลองการชำระเงิน (service_role ฝั่ง server)
├─ api/webhook/route.ts       # webhook ผู้ให้บริการชำระเงิน
├─ not-found.tsx sitemap.ts robots.ts icon.svg
components/
├─ Header.tsx Footer.tsx BottomNav.tsx LogoIcon.tsx
├─ MovieGrid.tsx              # ตารางการ์ด (ใช้ได้ทั้ง server/client)
├─ GenreFilterBar.tsx         # ตัวกรองหน้า /movies (ปรับค่าผ่าน URL)
├─ Pagination.tsx             # ตัวแบ่งหน้าแบบลิงก์ (ทำงานได้แม้ไม่มี JS)
├─ SavedMovies.tsx            # โหมด saved=1 (อ่าน localStorage — client)
├─ AdminGate.tsx              # gate แอดมินฝั่ง UI (กันจริงอยู่ที่ RLS)
├─ ServiceWorkerRegister.tsx  # ลงทะเบียน /sw.js (production เท่านั้น)
├─ home/                      # HeroCarousel / ContinueWatching / Recommendations / HomeSection / UpdateDate
└─ LegalPage.tsx              # โครงหน้าข้อความนโยบาย
lib/
├─ supabase.ts                # browser client (anon key)
├─ supabase-server.ts         # server client (อ่านข้อมูลสาธารณะ)
├─ supabase-admin.ts          # service_role client (server only)
├─ data.ts                    # client helpers (fetchMoviesList / fetchEpisodeCounts / fetchRecommendations)
├─ data-server.ts             # server data ด้วย 'use cache' (getMoviesLight / getEpisodeCounts / getViewCounts / ...)
├─ history.ts use-admin.ts views.ts types.ts
scripts/
├─ generate-icons.mjs         # สร้างไอคอน PWA จากโลโก้แบรนด์ (sharp)
├─ refresh-episodes.sh        # รีเฟรชลิงก์ตอนอัตโนมัติ (ตั้ง cron)
└─ scraper.js import-episodes.js (npm run scrape / import:episodes)
supabase/                     # SQL ทุกไฟล์ + README.md (คู่มือรัน + RLS) — ดู supabase/README.md
e2e/                          # pages.spec.ts + mobile.spec.ts (10 tests)
```

## Data Model (Supabase)

สรุปสั้น ๆ — รายละเอียดครบ + ลำดับการรัน SQL อยู่ที่ [supabase/README.md](supabase/README.md)

```
movies          id, title, description, poster_url, created_at, genre (comma-separated), is_completed
episodes        id, movie_id, title, episode_number, access_level (free | early_access),
                free_released_at, stream_path, is_published, created_at
profiles        id (= auth.users.id), email, role, created_at, username
subscriptions   id, user_id, status (active = VIP), stripe_*, current_period_end, updated_at
watch_history   id, user_id, movie_id, last_ep, total_ep, updated_at
view_counts     movie_id, views, updated_at          ← ตาราง (views.sql)
episode_counts  movie_id, episode_count              ← view (views.sql)
```

## เริ่มใช้งาน

```bash
npm install
# สร้าง .env.local แล้วเติมค่าตามตารางด้านล่าง
npm run dev
```

### Environment variables

| ตัวแปร | ใช้ที่ | หมายเหตุ |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | URL โปรเจค Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser + server | ปลอดภัยเมื่อเปิด RLS |
| `NEXT_PUBLIC_SITE_URL` | metadata / sitemap / robots | เช่น `https://example.com` |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | **ห้าม** ขึ้นต้นด้วย `NEXT_PUBLIC_` และห้าม commit |

### Scripts

| คำสั่ง | ทำอะไร |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` / `npm start` | production build / รัน build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:e2e` | Playwright E2E (10 tests — ใช้ dev server พอร์ต 3002) |
| `npm run scrape` | scrape ตอนใหม่ของเรื่องที่กำหนด (โหลด `.env.local` อัตโนมัติ) |
| `npm run import:episodes` | นำเข้ารายการตอนแบบ manual |
| `node scripts/generate-icons.mjs` | สร้างไอคอน PWA ใหม่หลังแก้โลโก้ |

ตั้งค่า scraper เพิ่มเติมได้ผ่าน env: `SCRAPE_MOVIE_ID`, `SCRAPE_TARGET_URL`, `SCRAPE_FREE_EPISODES`
และ importer: `IMPORT_MOVIE_ID`

## ระบบฝั่ง Server (Cache Components)

- หน้าแรก + `/movies` เป็น **Server Component** — กรอง/ค้น/เรียง/แบ่งหน้าทำบน server และแคชด้วย `'use cache'` (`lib/data-server.ts`)
- ตัวกรองทั้งหมดอยู่ใน URL (`/movies?genre=…&status=completed&search=…&sort=popular&page=2&saved=1`) — แชร์ลิงก์ได้ + Google เห็นเนื้อหาครบ
- โหมด "เรื่องที่เก็บไว้" (`saved=1`) อ่าน `localStorage: bookmarked_movies` จึงเป็น client (`SavedMovies.tsx`)
- Route เก่า `/watch?movieId=` redirect ไป canonical `/title/<ชื่อเรื่อง>/watch` (ไม่มี movieId → 404)

## Monitoring

- **การเล่นวิดีโอ** — ค้นหา `"source":"playback"` ใน log ฝั่งเซิร์ฟเวอร์ แล้วจัดกลุ่มตาม `movieId` และ `episodeNumber` ใช้จำนวน `play_started` หารด้วย `play_attempt` เพื่อประมาณสัดส่วนการเริ่มเล่นสำเร็จ และใช้ `startupMs` ดูเวลาตั้งแต่เบราว์เซอร์รับคำสั่งเล่นจนวิดีโอเริ่มเล่นจริง เหตุการณ์ `video_error` แยกช่วงโหลด เริ่มเล่น และหลังเริ่มเล่นแล้ว สถิติอิงเหตุการณ์ที่เบราว์เซอร์ส่งมาถึง
- **รีเฟรชลิงก์วิดีโอ** — `npm run newscraper` ใช้สคริปต์เดียวกับ PM2 แต่ละรอบบันทึก `episode_refresh_summary` พร้อมจำนวนตอนที่เพิ่ม อัปเดต ข้าม และล้มเหลว งานคืน exit code 1 เมื่อมีข้อผิดพลาด

- **`GET /api/health`** — ตอบ 200 `{"status":"ok",...}` เมื่อ Supabase + view `episode_counts` ใช้งานได้, 503 เมื่อล้ม (no-store)
- GitHub Actions มี job `production-smoke` รอ deploy เสร็จแล้วเช็ค `/api/health` ทุกครั้งที่ push ขึ้น main — พังจะเห็นใน PR/push ทันที
- จะต่อยอด: เปิด Vercel Analytics / Speed Insights จาก dashboard หรือเอาผลจาก `instrumentation-client` ไปยิงบริการ APM

## PWA

- ติดตั้งได้ (manifest ครบ + ไอคอน PNG 192/512 maskable-safe สร้างจากโลโก้แบรนด์)
- ออฟไลน์: เปิดหน้าไม่ได้เมื่อเน็ตหลุด → โชว์ `/offline`; static assets (`/_next/static`, `/icons`) แคช cache-first
- Service worker ลงทะเบียนเฉพาะ production (dev ไม่ลงทะเบียน กันแคชโค้ดเก่า)

## หมายเหตุความปลอดภัย

- `SUPABASE_SERVICE_ROLE_KEY` ใช้เฉพาะ `app/api/vip/activate`, `app/api/webhook` และสคริปต์เท่านั้น
- RLS ปิดการเขียนจาก anon ทุกตาราง (RESTRICTIVE policies — ดู `supabase/schema.sql` + [supabase/README.md](supabase/README.md))
- Gate แอดมินฝั่ง UI (`AdminGate`) เป็นแค่ UX — การกันจริงอยู่ที่ RLS (supabase-js เก็บ session ใน localStorage)
- `/api/vip/activate` เป็น **การจำลองการชำระเงิน** สำหรับ dev — production ตั้ง `ENABLE_VIP_SIMULATION=false` (ตั้งแล้ว) ให้ตอบ 403 และใช้ webhook จริง
