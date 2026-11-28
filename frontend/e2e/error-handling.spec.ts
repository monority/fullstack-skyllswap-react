import { test, expect } from '@playwright/test';
import { installApiMocks, mockUser } from './fixtures';

test.describe("Gestion d'erreurs", () => {
  test('API injoignable : le statut du header passe à Hors ligne', async ({
    page,
  }) => {
    await installApiMocks(page, { apiDown: true });
    await page.goto('/');

    await expect(page.locator('.header-status')).toContainText('Hors ligne');
    // La landing reste utilisable malgré l'API down
    await expect(page.locator('.auth-form')).toBeVisible();
  });

  test('erreurs 500 sur /api/auth/me : la landing reste rendue', async ({
    page,
  }) => {
    await page.route('**/api/**', async route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/api/auth/me') {
        return route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: '{"message":"internal server error"}',
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{}',
      });
    });

    await page.goto('/');
    await expect(page.locator('.auth-form')).toBeVisible();
  });

  test('état de chargement visible pendant le chargement du dashboard', async ({
    page,
  }) => {
    await page.route('**/api/**', async route => {
      const path = new URL(route.request().url()).pathname;
      // Login rapide, reste lent : le dashboard se monte donc AVANT la
      // résolution de ses chargements, et aria-busy est observable.
      const delay = path === '/api/auth/login' ? 0 : 1500;
      await new Promise(resolve => setTimeout(resolve, delay));
      const bodies: Record<string, unknown> = {
        '/api/auth/login': { user: mockUser, csrfToken: 'e2e' },
        '/api/auth/me': { user: mockUser },
        '/api/stats': { members: 1, skills: 1, exchanges: 0 },
        '/api/profile/me': { profile: mockUser.profile },
        '/api/skills': { count: 1, items: [] },
        '/api/conversations': { conversations: [] },
        '/api/matches/me': {
          user: mockUser.name,
          city: 'Paris',
          bestMatch: null,
          topMatches: [],
        },
      };
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(bodies[path] ?? {}),
      });
    });

    // Connexion (champs préremplis) : la landing n'a plus d'état busy,
    // c'est le dashboard qui porte aria-busy pendant le chargement.
    await page.goto('/');
    await page
      .locator('.auth-form')
      .getByRole('button', { name: 'Me connecter' })
      .click();
    await page.waitForURL('**/home', { timeoutMs: 10_000 });
    await expect(page.locator('main[aria-busy="true"]')).toBeVisible();
  });
});
