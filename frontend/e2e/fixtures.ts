import type { Page } from '@playwright/test';

/**
 * Couche de mocks API pour les e2e : aucune base de données ni backend requis.
 * Les réponses portent les en-têtes CORS car le front appelle
 * http://localhost:4000 depuis http://localhost:5173.
 */

export const mockUser = {
  id: 1,
  name: 'Nyx Test',
  email: 'nyx@test.com',
  profile: {
    city: 'Paris',
    availability: 'flexible',
    offers: ['React', 'Node.js'],
    needs: ['Design UI'],
  },
};

export const mockSkills = [
  { id: 1, slug: 'javascript', label: 'JavaScript', usageCount: 5 },
  { id: 2, slug: 'design-ui', label: 'Design UI', usageCount: 3 },
  { id: 3, slug: 'photographie', label: 'Photographie', usageCount: 2 },
];

export const mockMatches = {
  user: mockUser.name,
  city: 'Paris',
  bestMatch: {
    matchId: 2,
    pseudo: 'Camille',
    gives: 'Competences compatibles trouvees',
    wants: 'Besoins reciproques identifies',
    city: 'Paris',
    availability: 'soir',
    compatibility: 100,
  },
  topMatches: [
    {
      matchId: 2,
      pseudo: 'Camille',
      gives: 'Competences compatibles trouvees',
      wants: 'Besoins reciproques identifies',
      city: 'Paris',
      availability: 'soir',
      compatibility: 100,
    },
    {
      matchId: 3,
      pseudo: 'Hugo',
      gives: 'Aucun recoupement fort',
      wants: 'Peu de besoins reciproques',
      city: 'Rennes',
      availability: 'matin',
      compatibility: 20,
    },
  ],
  comparedProfiles: 2,
};

export const mockConversations = [
  {
    id: 10,
    participants: [
      { id: 1, name: 'Nyx Test' },
      { id: 2, name: 'Camille' },
    ],
    messages: [
      {
        id: 1,
        content: 'Salut, on échange React contre Design ?',
        sender: { id: 2, name: 'Camille' },
        createdAt: '2026-01-01T10:00:00Z',
      },
    ],
    updatedAt: '2026-01-01T10:05:00Z',
  },
  {
    id: 11,
    participants: [
      { id: 1, name: 'Nyx Test' },
      { id: 3, name: 'Hugo' },
    ],
    messages: [],
    updatedAt: '2026-01-01T09:00:00Z',
  },
];

export const mockMessages = [
  {
    id: 1,
    content: 'Salut, on échange React contre Design ?',
    sender: { id: 2, name: 'Camille' },
    createdAt: '2026-01-01T10:00:00Z',
  },
];

export interface MockOptions {
  /** /api/auth/me renvoie un utilisateur (session existante). */
  authenticated?: boolean;
  /** Toutes les requêtes API échouent (backend injoignable). */
  apiDown?: boolean;
  /** /api/auth/login renvoie 401. */
  loginFails?: boolean;
}

export async function installApiMocks(page: Page, options: MockOptions = {}) {
  const {
    authenticated = false,
    apiDown = false,
    loginFails = false,
  } = options;

  await page.route('**/api/**', async route => {
    const request = route.request();
    const method = request.method();
    const path = new URL(request.url()).pathname;

    // Echo de l'origine appelante : les e2e tournent sur un port dédié qui
    // peut changer (baseURL du playwright.config).
    const corsHeaders = {
      'Access-Control-Allow-Origin':
        request.headers().origin || 'http://localhost:5193',
      'Access-Control-Allow-Credentials': 'true',
    };

    if (apiDown) {
      return route.abort('failed');
    }

    if (method === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: {
          ...corsHeaders,
          'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type,x-csrf-token',
        },
      });
    }

    const json = (data: unknown, status = 200) =>
      route.fulfill({
        status,
        headers: corsHeaders,
        contentType: 'application/json',
        body: JSON.stringify(data),
      });

    if (path === '/api/stats')
      return json({ members: 42, skills: 12, exchanges: 7 });
    if (path === '/api/health')
      return json({ status: 'ok', service: 'skyllswap-api' });
    if (path === '/api/skills')
      return json({ count: mockSkills.length, items: mockSkills });
    if (path === '/api/auth/me') {
      return authenticated
        ? json({ user: mockUser })
        : json({ message: 'Unauthorized' }, 401);
    }
    if (path === '/api/auth/login') {
      return loginFails
        ? json({ message: 'invalid credentials' }, 401)
        : json({ user: mockUser, csrfToken: 'csrf-e2e' });
    }
    if (path === '/api/auth/register')
      return json({ user: mockUser, csrfToken: 'csrf-e2e' }, 201);
    if (path === '/api/auth/refresh')
      return json({ message: 'Invalid or expired refresh token' }, 401);
    if (path === '/api/auth/logout') return json({ message: 'logout ok' });
    if (path === '/api/profile/me') return json({ profile: mockUser.profile });
    if (path === '/api/matches/me') return json(mockMatches);
    if (path === '/api/conversations' && method === 'GET')
      return json({ conversations: mockConversations });
    if (path === '/api/conversations' && method === 'POST') {
      return json({ conversation: mockConversations[0] }, 201);
    }
    if (
      /\/api\/conversations\/\d+\/messages$/.test(path) &&
      method === 'POST'
    ) {
      return json(
        {
          message: {
            id: 99,
            content: "Message envoyé depuis l'e2e",
            sender: { id: 1, name: mockUser.name },
            createdAt: '2026-01-01T11:00:00Z',
          },
        },
        201
      );
    }
    if (/\/api\/conversations\/\d+\/messages$/.test(path)) {
      return json({ messages: mockMessages });
    }

    return json({});
  });
}

/** Connexion via le formulaire de la landing, puis attente du dashboard. */
export async function loginViaForm(page: Page) {
  await page.goto('/');
  const authForm = page.locator('.auth-form');
  await authForm.getByRole('button', { name: 'Connexion' }).click();
  await authForm.locator('input[type="email"]').fill('nyx@test.com');
  await authForm.locator('input[type="password"]').fill('password123');
  await authForm.getByRole('button', { name: 'Me connecter' }).click();
  await expectNavVisible(page);
}

export async function expectNavVisible(page: Page) {
  await page
    .getByTestId('nav-home')
    .waitFor({ state: 'visible', timeout: 10_000 });
}
