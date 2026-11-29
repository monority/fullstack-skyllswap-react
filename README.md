# SkyllSwap

Plateforme d'échange de compétences entre pairs : créez votre profil (offres / besoins), découvrez vos matchs compatibles et discutez directement.

## Stack

| Frontend | Backend | Database |
|----------|---------|----------|
| React 19 + Vite + TypeScript + React Router | Express 5 + Socket.IO (TypeScript, pino) | PostgreSQL + Prisma |

Monorepo pnpm : `frontend/` + `backend/` via `pnpm-workspace.yaml`.

## Prérequis

- Node >= 18.18 (recommandé : 22)
- pnpm >= 8 (`corepack enable` ou `npm i -g pnpm`)

## Lancer le projet

```bash
# À la racine
pnpm install

# Backend — copier l'exemple d'env puis migrer la base
cp backend/.env.example backend/.env
pnpm --dir backend prisma:migrate
pnpm dev:backend          # http://localhost:4000

# Frontend (autre terminal)
pnpm dev                  # http://localhost:5173
```

## Démo locale sans backend

Un serveur de démo autonome (API simulée en mémoire, zéro dépendance) permet de
présenter le frontend buildé sans base de données :

```bash
pnpm build:frontend
VITE_API_URL=http://localhost:5199 pnpm --dir frontend build   # cible l'API de démo
node scripts/demo-server.mjs                                    # http://localhost:5199
```

Compte démo : `demo@skyllswap.app` / `Demo1234!` (prérempli sur l'écran de connexion).
Les données sont en mémoire — un redémarrage les réinitialise.

## Tests

```bash
# Backend : Jest + supertest + socket.io-client (75 tests, couverture seuillée)
pnpm test:backend
pnpm --dir backend test:coverage

# Frontend : Vitest + Testing Library (50 tests, couverture seuillée)
pnpm test
pnpm --dir frontend test:coverage

# E2E : Playwright avec API mockée (30 specs, backend et DB non requis)
pnpm test:e2e
```

Les e2e interceptent `/api/**` via `frontend/e2e/fixtures.ts` : aucun serveur à lancer, ils tournent en ~7 s.

## Build & typecheck

```bash
pnpm build          # front (vite) ; back : exécution TS directe via tsx, pas de build
pnpm --dir backend typecheck
pnpm lint           # ESLint front (react-hooks inclus sur le TS)
```

## Endpoints utiles

- `POST /api/auth/register` / `POST /api/auth/login` / `POST /api/auth/refresh` / `POST /api/auth/logout`
- `GET  /api/auth/me`
- `GET/PUT /api/profile/me`
- `GET  /api/skills`
- `GET  /api/matches/me` (filtres `city`, `availability`)
- `GET/POST /api/conversations`, `GET/POST /api/conversations/:id/messages`

Auth par cookies httpOnly (access token 15 min + refresh 7 jours, refresh tokens hashés en base) + CSRF sur les mutations. Socket.IO authentifié au handshake via le cookie de session ; seuls les participants d'une conversation rejoignent sa room.

## Structure

```
backend/
  src/
    app.ts               # middleware chain + 404/error handler JSON
    config.ts            # env + constantes
    lib/                 # logger (pino), prisma
    middleware/          # authRequired, csrf, rate limiters
    routes/              # auth, profile, skills, matches, conversations
    services/            # tokens/cookies, validation, matching, mappers
    sockets/             # Socket.IO (auth handshake + rooms par conversation)
  __tests__/             # api, sécurité, socket (Prisma mocké)
frontend/
  src/
    App.tsx              # router (/, /home, /matches, /skills, /profile, /messaging)
    context/             # Auth, AppData, Matches, Messaging
    pages/               # Landing + pages du dashboard
    components/          # UI, Layout, Auth, Matches, Messaging, Profile, Skills, Seo, Error
    hooks/               # useApi, useAuth, useProfile, useMatches, useMessaging, useRealtime
    services/api.ts      # fetch wrapper (CSRF + credentials)
  e2e/                   # Playwright + fixtures (mocks API)
```

## Déploiement

- Frontend : Vercel (`frontend/vercel.json`)
- Backend : Render (`npm start` → tsx exécute le TS directement ; le typecheck tourne en CI) + Neon PostgreSQL
- CI GitHub Actions : lint/typecheck/tests front, tests + couverture back, Playwright, déploiements via secrets (`RENDER_DEPLOY_HOOK`, `VERCEL_*` — voir `.github/SECRETS_SETUP.md`)
