import { test, expect } from '@playwright/test';
import { installApiMocks } from './fixtures';

test.describe('Routes protégées', () => {
  test('un visiteur non connecté est renvoyé vers la landing', async ({
    page,
  }) => {
    await installApiMocks(page, { authenticated: false });

    await page.goto('/matches');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.auth-form')).toBeVisible();
  });

  test('un utilisateur connecté sur / est renvoyé vers /home', async ({
    page,
  }) => {
    await installApiMocks(page, { authenticated: true });

    await page.goto('/');
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("l'accès direct aux sections protégées fonctionne connecté", async ({
    page,
  }) => {
    await installApiMocks(page, { authenticated: true });

    await page.goto('/messaging');
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await expect(page.locator('.conv-list')).toBeVisible();
  });
});
