# SkyllSwap — Frontend

React 19 + Vite + TypeScript + React Router. La documentation complète du projet (stack, lancement, tests, déploiement) est dans le [README racine](../README.md).

## Commandes

```bash
pnpm dev          # serveur de dev (http://localhost:5173)
pnpm build        # build de production -> dist/
pnpm lint         # ESLint (react-hooks inclus sur le TS)
pnpm test         # Vitest (unitaires)
pnpm test:coverage
pnpm test:e2e     # Playwright — API mockée via e2e/fixtures.ts, backend non requis
```

## Structure

```
src/
  App.tsx            # router : / (landing) + /home /matches /skills /profile /messaging
  context/           # Auth, AppData, Matches, Messaging (partage d'état, zéro props drilling)
  pages/             # Landing + pages du dashboard
  components/        # UI (Button/Input/Select), Layout, Auth, Matches, Messaging, Profile, Skills, Seo, Error
  hooks/             # useApi, useAuth, useProfile, useMatches, useMessaging, useRealtime, useDebounce
  services/api.ts    # fetch wrapper (credentials + CSRF)
  styles/            # base.css (tokens), layout, header, components, app
e2e/                 # specs Playwright + fixtures (mocks API)
```

Le compte démo prérempli sur l'écran de connexion est défini dans `src/pages/LandingPage.tsx`.
