import { test, expect } from '@playwright/test';
import { installApiMocks, loginViaForm, mockUser } from './fixtures';

test.describe("Flux d'authentification", () => {
  test('connexion valide ouvre le dashboard', async ({ page }) => {
    await installApiMocks(page);
    await loginViaForm(page);

    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByTestId('nav-messaging')).toBeVisible();
    await expect(page.locator('.sidebar-identity')).toContainText(
      mockUser.name
    );
  });

  test("connexion invalide affiche l'erreur de l'API", async ({ page }) => {
    await installApiMocks(page, { loginFails: true });
    await page.goto('/');

    const authForm = page.locator('.auth-form');
    await authForm.getByRole('button', { name: 'Connexion' }).click();
    await authForm.locator('input[type="email"]').fill('nyx@test.com');
    await authForm.locator('input[type="password"]').fill('wrong-password');
    await authForm.getByRole('button', { name: 'Me connecter' }).click();

    await expect(authForm.locator('.hint')).toHaveText('invalid credentials');
    // On reste sur la landing
    await expect(page.locator('.auth-landing')).toBeVisible();
  });

  test('inscription affiche le champ pseudo et crée le compte', async ({
    page,
  }) => {
    await installApiMocks(page);
    await page.goto('/');

    const authForm = page.locator('.auth-form');
    await authForm.getByRole('button', { name: 'Inscription' }).click();
    await expect(
      authForm.locator('input[placeholder="Ton pseudo"]')
    ).toBeVisible();

    await authForm.locator('input[placeholder="Ton pseudo"]').fill('Nyx');
    await authForm.locator('input[type="email"]').fill('nyx@test.com');
    await authForm.locator('input[type="password"]').fill('password123');
    await authForm.getByRole('button', { name: 'Créer mon compte' }).click();

    await expect(page.getByTestId('nav-home')).toBeVisible();
  });

  test('déconnexion ramène à la landing', async ({ page }) => {
    await installApiMocks(page);
    await loginViaForm(page);

    await page.locator('.header-logout').click();

    await expect(page.locator('.auth-form')).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });
});
