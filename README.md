# 🎯 English A2 → B2

> Ingliz tilini A2 dan B2 darajasigacha o'rganish uchun to'liq interaktiv platforma.
> Sun'iy intellekt yordamida — real-time suhbat, grammar tahlili va speaking score.

[![Version](https://img.shields.io/badge/version-2.0-gold)](https://github.com/your-username/english-a2-b2/releases)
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
| 🎓 | **16 ta to'liq dars** | 4 oy, A2→B2. Present Simpledan Advanced Modalsgacha |
| 🤖 | **AI o'qituvchi** | Claude Haiku API orqali real-time suhbat, grammatika tahlili |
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
- **Claude Haiku API** orqali real-time suhbat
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
│  Claude Haiku API (Anthropic) · Google Auth Library │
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
OpenAIEnglish/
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
│   ├── api.js                # Shared API calls, esc(), auth helpers
│   ├── app.js                # Main app (1766 satr) — lessons, quiz,
│   │                         #   speaking, AI chat, vocab, progress
│   ├── dashboard.js          # Statistics dashboard
│   ├── lessons-data.js       # 16 dars to'liq kontenti (2392 satr)
│   ├── grammar-checker.js    # Grammar validation
│   ├── writing.js            # Writing exercises
│   └── goals.js              # Goal tracking
│
└── backend/
    ├── Dockerfile            # Node.js 20 Alpine
    ├── package.json          # Express, pg, bcryptjs, JWT, etc.
    └── src/
        ├── server.js         # Entry point, migrate + listen
        ├── db/
        │   ├── pool.js       # PostgreSQL pool (DATABASE_URL)
        │   └── migrate.js    # Schema migration + admin seed
        ├── middleware/
        │   └── auth.js       # JWT auth, adminOnly
        ├── config/
        │   └── lessons.js    # Backend metadata (16 lessons)
        └── routes/
            ├── auth.js       # Login, register, OTP, Google, Telegram
            ├── progress.js   # User progress CRUD, current-lesson
            ├── admin.js      # Stats, users CRUD, CSV, analytics
            ├── ai.js         # Claude Haiku chat
            └── speaking.js   # Audio upload, score, history
```

---

## 🚀 Tez boshlash

### Kerakli
- Docker + Docker Compose
- 1 GB RAM (PostgreSQL + Node.js)

### 1. Clone va sozlash

```bash
git clone https://github.com/your-username/english-a2-b2.git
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
| `ANTHROPIC_API_KEY` | ❌ | — | Claude AI uchun (agar ishlatilsa) |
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
| Email | `admin@english.uz` |
| Parol | `admin123` |

> ⚠️ Productionda `JWT_SECRET` va `POSTGRES_PASSWORD` ni o'zgartiring!

---

## 🌐 Deployment (Render — tavsiya)

**0$ — karta kerak emas, 10 user bemalol sigʻadi.**

### Blueprint orqali (auto-deploy, 2 daqiqa)

1. GitHub repo yarating, push qiling
2. [Render.com](https://render.com) → GitHub login → **New Blueprint**
3. Repo'ni tanlang → `render.yaml` ni avtomat topadi
4. **Blueprint Name** → `english-a2-b2`
5. **Create Blueprint** → Render avtomat hamma narsani yaratadi:
   - PostgreSQL database
   - Web service (Docker)
   - `JWT_SECRET` avtomat generatsiya qilinadi
6. Waiting... **Done!** URL ochiladi

### Qo'lda (render.yaml bo'lmasa)

1. **Dashboard** → **New +** → **Web Service**
2. Connect GitHub repo → **Dockerfile** (yo'l: `Dockerfile.render`)
3. **Name**: `english-api`, **Plan**: Free
4. Environment variables:

```
PORT=3001
JWT_SECRET=...(kamida 32 belgi)...
```

5. **New +** → **PostgreSQL** → Free plan → Create
6. PostgreSQL Dashboard → **Connections** → `Internal Database URL` ni copy
7. Web Service → **Environment** → `DATABASE_URL` ga pastga `Internal Database URL` ni qo'ying
8. **Manual Deploy** → **Deploy latest commit**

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

### Test (agar yozilgan bo'lsa)

```bash
npm test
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

- [Claude Haiku API docs](https://docs.anthropic.com/)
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

# Railway (karta kerak, trial tugagan bo'lsa)
# railway.com → New Project → Deploy from GitHub → Add PostgreSQL
```

---

## 🔐 Xavfsizlik

| Himoya | Qayerda |
|---|---|
| SQL injection | Allowlist sort params, parameterized queries |
| XSS | `esc()`, `escAttr()`, `textContent` (3 qatlam) |
| CSV injection | `escCsv()` — formula prefix, quote escaping |
| JWT expiry | 30 kun, middleware orqali verifikatsiya |
| OTP rate-limit | 3 ta/5 daqiqa, 6 xonali kod, 5 daqiqa amal |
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
| **1-oy** Poydevor | Present Simple, Continuous, Past Simple/Continuous, Future, Modals | A2→B1 |
| **2-oy** Qurilish | Present Perfect, PP vs Past Simple, Passive Voice, Conditionals 0,1,2 | B1 |
| **3-oy** Tezlashtirish | Linking (Contrast/Cause), Reported Speech, Relative Clauses | B1+→B2 |
| **4-oy** B2 Mustahkamlash | Type 3 + Mixed, Advanced Modals | B2 |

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
| GitHub Issues | [Yangi masala ochish](https://github.com/your-username/english-a2-b2/issues/new) |
| Telegram | [@english_uz_bot](https://t.me/english_uz_bot) |

---

## ⭐ Statistika

![GitHub stars](https://img.shields.io/github/stars/your-username/english-a2-b2?style=social)
![GitHub forks](https://img.shields.io/github/forks/your-username/english-a2-b2?style=social)
![GitHub watchers](https://img.shields.io/github/watchers/your-username/english-a2-b2?style=social)

---

<p align="center">
  <sub>Built with ❤️ for Uzbek students · English A2 → B2</sub>
  <br>
  <sub>Agar loyiha foydali bo'lsa, ⭐ bosing!</sub>
</p>
