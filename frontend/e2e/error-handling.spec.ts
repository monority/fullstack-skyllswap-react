import { test, expect } from '@playwright/test';
import { installApiMocks } from './fixtures';

test.describe("Gestion d'erreurs", () => {
  test('API injoignable : le statut serveur passe à Hors ligne', async ({
    page,
  }) => {
    await installApiMocks(page, { apiDown: true });
    await page.goto('/');

    await expect(page.locator('.auth-health-module')).toContainText(
      'Hors ligne'
    );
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

  test('état de chargement visible pendant les requêtes initiales', async ({
    page,
  }) => {
    await page.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 800));
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{}',
      });
    });

    await page.goto('/');
    await expect(page.locator('main[aria-busy="true"]')).toBeVisible();
  });
});
