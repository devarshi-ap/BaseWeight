# 🎒 BaseWeight

Track every ounce of your backpacking gear. Log what you own, see what each system weighs, and know your total pack weight before you hit the trail.

## 📸 Screenshots

| Locker | Add gear | Profile |
|:---:|:---:|:---:|
| ![Locker view](docs/screenshots/locker.png) | ![Add gear sheet](docs/screenshots/add-gear.png) | ![Profile and units](docs/screenshots/profile.png) |

## ✨ Features

- 🔐 Sign in with Google
- 🧳 Build a gear locker organized by system and slot (Pack, Shelter, Sleep, and more)
- ➕ Add, edit, and delete gear items
- ⚖️ See weights per item, per slot, per system, and in total
- 🔁 Switch between lb/oz and g/kg
- 📱 Install it on your phone as an app (PWA)

## 🛠 Tech stack

- **Backend:** Java 21, Spring Boot, Spring Security (Google OAuth2), Spring Session, Spring Data JPA, Flyway
- **Database:** PostgreSQL 17
- **Frontend:** React (TanStack Query, React Router), TypeScript, Vite, Tailwind CSS
- **Testing:** [JUnit, Testcontainers, MockMvc]=(backend); [Vitest, React Testing Library]=(frontend)
- **CI/CD:** Docker, GitHub Actions, Vercel (frontend), Render (backend), Neon (database)

## 🚀 Getting started

### Prerequisites

- ☕ Java 21
- 🟢 Node.js (LTS)
- 🐳 Docker Desktop (for the local database and tests)
- 🔑 A Google OAuth client ID and secret

### 1. Start the database

```bash
docker compose up -d
```

The local database runs on port `5433`.

### 2. Configure secrets

Copy the example env file and fill in your Google credentials:

```bash
cp .env.example .env
```

Never commit `.env`. It's already in `.gitignore`.

### 3. Run the backend

```bash
cd backend
./mvnw spring-boot:run
```

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). API calls under `/api` are proxied to the backend.

## 🧪 Running tests

```bash
# Backend (needs Docker running for Testcontainers)
cd backend
./mvnw verify

# Frontend
cd frontend
npm run test:run
npm run lint
npm run build
```

## 🗺 Roadmap

- [x] 🧳 **v0.1:** Google sign-in and profile
- [x] 🎒 **v0.2:** Gear locker (read-only)
- [ ] ➕ **v0.3:** Log real gear, share with friends, unit toggle
- [ ] ✅ **v1.0:** Coverage, custom slots, polish
- [ ] 🧭 **v2:** Loadouts and pack mode
- [ ] 👥 **v3:** Group trips

## 📁 Project structure

```
backend/     Spring Boot API (feature packages: auth, user, catalog, gear, locker)
frontend/    React app (features: auth, locker, gear, profile, layout)
```

## 🤝 Contributing

1. Branch off `main` (`feat/...`, `fix/...`, `chore/...`).
2. Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.
3. Open a PR. CI must pass before merging. `main` is protected.