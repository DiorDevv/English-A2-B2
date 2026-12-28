# 🎯 LinguaLevel — English A2 → B2

🌐 **Live:** https://lingualevel.vercel.app

> Ingliz tilini A2 dan B2 darajasigacha o'rganish uchun to'liq interaktiv platforma.
> Sun'iy intellekt yordamida — real-time suhbat, grammar tahlili va speaking score.

[![Version](https://img.shields.io/badge/version-2.0-gold)](https://github.com/DiorDevv/English-A2-B2/releases)
[![Stack](https://img.shields.io/badge/stack-Express%2BPostgreSQL%2BNginx-2DD4B0)]()
[![PWA](https://img.shields.io/badge/PWA-Ready-9B8FE8)]()
[![Mobile](https://img.shields.io/badge/Responsive-Yes-4ADE80)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()
[![Docker](https://img.shields.io/badge/docker-ready-2496ED?logo=docker)]()
[![PRs](https://img.shields.io/badge/PRs-welcome-brightgreen)]()
[![Code style](https://img.shields.io/badge/code_style-standard-ff69b4)]()

---

## ✨ Asosiy ustunliklar

| | Imkoniyat | Tavsif |
|---|---|---|
| 🎓 | **22 ta to'liq dars** | 4 oy, A1→B2. Gap tuzilishidan Advanced Modalsgacha |
| 🤖 | **AI o'qituvchi** | OpenRouter orqali AI bilan real-time suhbat, grammatika tahlili |
| 🎤 | **Speaking practice** | Voice recording, AI score, transcript, audio saqlash |
| 📝 | **Writing practice** | Yozma mashqlar, AI tekshiruvi |
| 🧠 | **SRS Flashcards** | Smart interval takrorlash (leitner system) |
| 📊 | **Dashboard** | Batafsil statistika, progress chart, oylik natijalar |
| 🏆 | **Test tizimi** | Har darsda 10+ savol, ball va natija tahlili |
| 📱 | **Mobile/Desktop** | To'liq responsive — telefon, planshet, kompyuter |
| ⚡ | **PWA** | Offline ishlash, app-like experience |
| 🔐 | **OTP login** | Email orqali kod bilan kirish (parolsiz opsiya) |
| 🔑 | **Google/Telegram auth** | Google va Telegram orqali bir klikda kirish |
| 🛡️ | **Admin panel** | Foydalanuvchilar, statistika, CSV export, bulk actions |
| 🐳 | **Docker** | 1 buyruqda deploy — PostgreSQL + API + Nginx |

---

## 📸 Screenshots

> *Tez orada — loyiha interfeysidan skrinshotlar*

| Dashboard | AI Chat | Speaking |
|:---:|:---:|:---:|
| Progress tracking | Real-time suhbat | Voice recording |
| Statistika | Grammatika tahlili | AI score |

---

## 🎯 Features in Detail

### 🤖 AI O'qituvchi
- **OpenRouter** (model `AI_MODEL` orqali tanlanadi) bilan real-time suhbat
- Grammatik xatolarni aniqlash va tushuntirish
- Kontekstga mos javoblar (dars mavzusiga asoslangan)
- Chat tarixi saqlanadi

### 🎤 Speaking Practice
- Mikrofon orqali ovoz yozish
- AI tomonidan talaffuz va grammatikani baholash
- Transcript avtomat yaratiladi
- Natijalar tarixi va chart ko'rinishida

### 🧠 SRS Flashcards (Leitner System)
- Aqlli interval takrorlash
- Har dars uchun maxsus kartochkalar
- Progressga qarab takrorlash chastotasi o'zgaradi

### 📊 Dashboard
- Umumiy statistika: bajarilgan darslar, ball, streak
- Oylik progress chart
- Speaking, writing, quiz natijalari
- So'nggi faoliyat timeline

### 🏆 Test & Quiz Tizimi
- Har darsda 10+ savol (multiple choice, true/false)
- Darhol natija va to'g'ri javob tahlili
- Ballar umumiy reytingga qo'shiladi

### ✍️ Writing Practice
- Mavzuli yozma mashqlar
- AI tomonidan grammatika va uslub tahlili
- Xatolarni batafsil tushuntirish

---

## ⚙️ Requirements

| Requirement | Version |
|-------------|---------|
| **Node.js** | 20 LTS+ |
| **Docker** | 24+ |
| **Docker Compose** | 2.20+ |
| **PostgreSQL** | 16+ (Docker orqali) |
| **RAM** | ≥1 GB |
| **Disk** | ≥512 MB |

---

## 🏗 Texnologiyalar

```
┌─────────────────────────────────────────────────────┐
│                    Frontend                         │
│  HTML5 · CSS3 (custom) · Vanilla JS (ES2024)       │
│  PWA (Service Worker + Manifest)                   │
│  Google Fonts (Playfair Display, DM Sans, JetBrains)│
└─────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────┐
│                    Backend                          │
│  Node.js 20 · Express.js · ESM modules             │
│  PostgreSQL 16 · JSONB · pg (node-postgres)        │
│  JWT (jsonwebtoken) · bcryptjs · express-validator │
│  OpenRouter AI · Google Auth · Vercel Blob (audio)  │
└─────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────┐
│                    Infrastructure                   │
│  Docker + Docker Compose                            │
│  Nginx (reverse proxy, static serve)                │
│  Healthcheck · Auto-restart                         │
└─────────────────────────────────────────────────────┘
```

---

## 📂 Loyiha tuzilishi

```
English-A2-B2/
├── vercel.json               # Vercel: static + /api serverless, build = migrate
├── api/index.js              # Vercel serverless entry (backend/src/app.js)
├── docker-compose.yml        # Services: db, api, web
├── Dockerfile                # Nginx static server
├── nginx.conf                # Reverse proxy /api → api:3001
├── manifest.json             # PWA manifest
├── sw.js                     # Service Worker (v3)
│
├── *.html                    # Sahifalar
│   ├── index.html            # SPA dashboard / bosh sahifa
│   ├── login.html            # Kirish (OTP + password)
│   ├── register.html         # Ro'yxatdan o'tish
│   ├── admin.html            # Admin panel
│   └── offline.html          # Offline fallback
│
├── css/
│   └── style.css             # Dark theme, responsive (494+ satr)
│
├── js/
│   ├── config.js, api.js     # Sozlamalar, API chaqiruvlari, esc()
│   ├── router.js, state.js   # SPA routing va holat
│   ├── lesson-player.js      # Dars pleyeri: qobiq, bosqichlar yo'lagi
│   ├── lesson-steps.js       # 8 bosqich ekrani (qoida, so'zlar, mashq, test, natija…)
│   ├── speaking-view.js      # Speaking (ovoz yozish, baho)
│   ├── ai-tutor.js           # AI o'qituvchi
│   ├── srs-flashcards.js     # Leitner kartochkalar
│   ├── dashboard.js          # Statistika
│   └── ...                   # writing, drills, ielts, goals, xp, achievements
│
├── data/                     # Darslar kontenti (JSON, oylar bo'yicha)
│
└── backend/
    ├── Dockerfile            # Node.js 20 Alpine
    ├── package.json          # Express, pg, bcryptjs, JWT, etc.
    ├── scripts/migrate.js    # Migratsiya (Vercel build va `npm run migrate`)
    ├── tests/                # Vitest + supertest
    └── src/
        ├── server.js         # Entry point, migrate + listen
        ├── db/
        │   ├── pool.js       # PostgreSQL pool (DATABASE_URL)
        │   └── migrate.js    # Schema migration + admin seed
        ├── middleware/
        │   └── auth.js       # JWT auth, adminOnly
        ├── config/           # API prefix, rate limit, CORS
        ├── lib/
        │   ├── rate-limit.js # Rate limit (Vercel'da PostgreSQL store)
        │   └── audio-storage.js # Audio: Vercel Blob yoki lokal disk
        └── routes/
            ├── auth.js       # Login, register, OTP, Google, Telegram
            ├── progress.js   # User progress CRUD, current-lesson
            ├── admin.js      # Stats, users CRUD, CSV, analytics
            ├── ai.js         # OpenRouter AI chat / grammar
            └── speaking.js   # Audio upload, score, history
```

---

## 🚀 Tez boshlash

### Kerakli
- Docker + Docker Compose
- 1 GB RAM (PostgreSQL + Node.js)

### 1. Clone va sozlash

```bash
git clone https://github.com/DiorDevv/English-A2-B2.git
cd english-a2-b2
```

### 2. Environment variables

`.env` faylida quyidagi o'zgaruvchilarni sozlang:

| Variable | Talab | Default | Tavsif |
|----------|-------|---------|--------|
| `PORT` | ❌ | `3001` | Backend port |
| `DATABASE_URL` | ✅ | — | PostgreSQL connection string |
| `POSTGRES_PASSWORD` | ✅ | — | PostgreSQL paroli (Docker) |
| `JWT_SECRET` | ✅ | — | Kamida 32 belgi random string |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | ✅ | — | Birinchi admin (migratsiyada yaratiladi) |
| `OPENROUTER_API_KEY` | ❌ | — | AI o'qituvchi uchun |
| `AI_MODEL` | ❌ | `openrouter/free` | OpenRouter modeli |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` | ❌ | — | OTP va parolni tiklash emaillari |
| `BLOB_READ_WRITE_TOKEN` | ❌ | — | Vercel Blob (bo'lmasa audio diskka yoziladi) |
| `ALLOWED_ORIGINS` | ❌ | — | CORS uchun domenlar (vergul bilan) |
| `APP_URL` | ❌ | `https://lingualevel.vercel.app` | AI so'rovlaridagi Referer |
| `GOOGLE_CLIENT_ID` | ❌ | — | Google auth uchun |
| `TELEGRAM_BOT_TOKEN` | ❌ | — | Telegram auth uchun |
| `NODE_ENV` | ❌ | `production` | `development` yoki `production` |

> ⚠️ **Productionda** `JWT_SECRET` va `POSTGRES_PASSWORD` kuchli va noyob bo'lishi kerak!

```bash
cp .env.example .env
# .env faylini ochib secretlarni yozing
```

### 3. Ishga tushirish

```bash
docker compose up -d
```

3 container ishga tushadi:
| Service | Port | Description |
|---|---|---|
| **web** | `8081` | Frontend + Nginx |
| **api** | `3001` | Backend API (internal) |
| **db** | `5432` | PostgreSQL (internal) |

🌐 **Open:** http://localhost:8081

### 4. Admin kirish

| Field | Value |
|---|---|
| Email | `.env` dagi `ADMIN_EMAIL` |
| Parol | `.env` dagi `ADMIN_PASSWORD` |

> ⚠️ Productionda `JWT_SECRET`, `POSTGRES_PASSWORD` va `ADMIN_PASSWORD` kuchli va noyob bo'lishi kerak!

---

## 🌐 Deployment (Vercel — hozirgi production)

Frontend statik fayllar sifatida, backend esa `api/index.js` orqali serverless funksiya sifatida ishlaydi.

1. Loyihani ulash: `vercel link`
2. Baza: `vercel integration add neon` (`DATABASE_URL` avtomatik qo'shiladi)
3. Audio uchun: `vercel blob create-store <nom> --access private`
4. O'zgaruvchilar: `vercel env add JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DB_SSL_REJECT_UNAUTHORIZED=false`, `ALLOWED_ORIGINS`
5. Deploy: `vercel --prod`

Migratsiyalar har deployda build bosqichida (`node backend/scripts/migrate.js`) avtomatik ishlaydi.
Vercel'da rate limit hisoblagichlari PostgreSQL'da saqlanadi (`rate_limits` jadvali).

Muqobil: `render.yaml` (Render Blueprint) yoki quyidagi VPS / Docker usuli.

---

## 🛠 Development

### Local development (without Docker)

```bash
# 1. PostgreSQL'ni ishga tushiring (local yoki Docker)
docker run -d --name pg \
  -e POSTGRES_PASSWORD=devpass \
  -e POSTGRES_DB=english_a2_b2 \
  -p 5432:5432 \
  postgres:16-alpine

# 2. Backend'ni ishga tushiring
cd backend
cp .env.example .env   # DATABASE_URL ni sozlang
npm install
npm run dev            # Nodemon bilan hot-reload

# 3. Frontend — oddiy HTTP server
cd ..
npx serve .
```

### Code quality

```bash
# ESLint tekshiruvi (agar sozlangan bo'lsa)
npm run lint

# Format tekshiruvi
npx prettier --check .

# Security audit
npm audit
```

### Testlar

```bash
npm test              # frontend + backend (Vitest)
cd backend && npm test  # faqat backend
```

---

## 🤝 Hissa qo'shish (Contributing)

1. Fork qiling
2. Feature branch yarating: `git checkout -b feature/my-feature`
3. O'zgarishlarni commit qiling: `git commit -am 'Add new feature'`
4. Branch'ni push qiling: `git push origin feature/my-feature`
5. **Pull Request** yarating

### Qoidalar
- Kod style'ga rioya qiling (existing patterns)
- `esc()`, `escAttr()`, `textContent` — XSS himoyasi majburiy
- Parameterized queries — SQL injection oldini olish
- Environment variables orqali secretlar (hardcode yo'q)

---

## 📚 Qo'shimcha resurslar

- [OpenRouter docs](https://openrouter.ai/docs)
- [Express.js dokumentatsiyasi](https://expressjs.com/)
- [PostgreSQL JSONB](https://www.postgresql.org/docs/16/datatype-json.html)
- [PWA documentation](https://web.dev/learn/pwa/)
- [Docker Compose docs](https://docs.docker.com/compose/)

---

### Yoki VPS / Railway

```bash
# VPS
cp .env.example .env
nano .env
docker compose up -d

```

---

## 🔐 Xavfsizlik

| Himoya | Qayerda |
|---|---|
| SQL injection | Allowlist sort params, parameterized queries |
| XSS | `esc()`, `escAttr()`, `textContent` (3 qatlam) |
| CSV injection | `escCsv()` — formula prefix, quote escaping |
| JWT expiry | `JWT_EXPIRY` (default 24 soat), middleware orqali verifikatsiya |
| Rate limit | Login/OTP/register cheklovlari; serverlessda PostgreSQL store |
| Ma'lumot sizishi | API javoblarida parol hash va provider ID'lar qaytarilmaydi |
| Telegram / Google | To'liq HMAC tekshiruvi (timing-safe), `email_verified` majburiy |
| Audio | Private Vercel Blob, faqat egasi yoki vaqtinchalik token bilan |
| Auth required | Barcha API route'lar (admin bundan mustasno) |
| Input validation | `express-validator` + custom regex |
| No hardcoded secrets | Barchasi environment variables |
| Docker isolation | 3 alohida container, internal network |

---

## 📊 API endpointlar

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Ro'yxatdan o'tish |
| POST | `/api/auth/login` | — | Parol bilan kirish |
| POST | `/api/auth/send-otp` | — | OTP kod yuborish |
| POST | `/api/auth/verify-otp` | — | OTP ni tasdiqlash |
| POST | `/api/auth/google` | — | Google orqali kirish |
| POST | `/api/auth/telegram` | — | Telegram orqali kirish |
| GET | `/api/auth/me` | ✅ | Joriy foydalanuvchi |
| GET | `/api/progress` | ✅ | Progress olish |
| POST | `/api/progress` | ✅ | Progress saqlash |
| POST | `/api/progress/current-lesson` | ✅ | Joriy darsni yangilash |
| POST | `/api/ai/chat` | ✅ | AI o'qituvchi bilan suhbat |
| POST | `/api/speaking/upload` | ✅ | Audio yuklash |
| POST | `/api/speaking/score` | ✅ | Speaking ball saqlash |
| GET | `/api/speaking` | ✅ | Speaking tarixi |
| GET | `/api/admin/stats` | 🔐 | Admin statistika |
| GET | `/api/admin/analytics` | 🔐 | Analytics ma'lumotlar |
| GET | `/api/admin/users` | 🔐 | Foydalanuvchilar ro'yxati |
| POST | `/api/admin/users` | 🔐 | Foydalanuvchi yaratish |
| PUT | `/api/admin/users/:id` | 🔐 | Foydalanuvchini tahrirlash |
| DELETE | `/api/admin/users/:id` | 🔐 | Foydalanuvchini o'chirish |
| POST | `/api/admin/reset-progress` | 🔐 | Progressni tiklash |
| GET | `/api/admin/export-csv` | 🔐 | CSV export |
| GET | `/api/health` | — | Health check |

---

## 🧠 Darslar tarkibi

| Oy | Darslar | Daraja |
|---|---|---|
| **1-oy** Asos (7) | Sentence Structure, Present Simple/Continuous, Articles, Past Simple/Continuous, Prepositions | A1→A2 |
| **2-oy** Rivojlanish (6) | Future, Modal Verbs 1–2, Present Perfect, PP vs Past Simple, Adjectives & Adverbs | A2→B1 |
| **3-oy** Chuqurlashtirish (5) | Countable/Uncountable, Passive Voice, Conditionals 0–2, Past Perfect, Reported Speech | B1→B1+ |
| **4-oy** Mustahkamlash (4) | Relative Clauses, Linking Words, Type 3 + Mixed, Advanced Modals | B1+→B2 |

Har bir darsda: Nazariya + Misollar + Mashqlar + AI Chat + Test + Speaking + Flashcards.

---

## 📱 Mobile Responsiveness

```
Breakpoints:   1024px ─── 768px ─── 600px ─── 400px
                     │         │         │         │
              Planshet  Planshet  Katta    Kichik
              landshaft  portret  telefon  telefon
```

Barcha elementlar moslashgan: lesson cards, speaking modals, quiz, dashboard, admin panel.

---

## 📄 Litsenziya

MIT License. Erkin foydalaning, oʻzgartiring, tarqating.

---

## 📬 Aloqa

| Platforma | Havola |
|-----------|--------|
| GitHub Issues | [Yangi masala ochish](https://github.com/DiorDevv/English-A2-B2/issues/new) |
| Telegram | [@english_uz_bot](https://t.me/english_uz_bot) |

---

## ⭐ Statistika

![GitHub stars](https://img.shields.io/github/stars/DiorDevv/English-A2-B2?style=social)
![GitHub forks](https://img.shields.io/github/forks/DiorDevv/English-A2-B2?style=social)
![GitHub watchers](https://img.shields.io/github/watchers/DiorDevv/English-A2-B2?style=social)

---

<p align="center">
  <sub>Built with ❤️ for Uzbek students · English A2 → B2</sub>
  <br>
  <sub>Agar loyiha foydali bo'lsa, ⭐ bosing!</sub>
</p>
