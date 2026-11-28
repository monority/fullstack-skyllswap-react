import { test, expect } from '@playwright/test';
import { installApiMocks, loginViaForm } from './fixtures';

test.describe('Navigation du dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page);
    await loginViaForm(page);
  });

  test('chaque section de la sidebar est atteignable', async ({ page }) => {
    await page.getByTestId('nav-matches').click();
    await expect(page).toHaveURL(/\/matches$/);
    await expect(page.locator('.main-section__header')).toHaveText('Matchs');

    await page.getByTestId('nav-skills').click();
    await expect(page).toHaveURL(/\/skills$/);
    await expect(page.locator('.main-section__header')).toHaveText(
      'Compétences'
    );

    await page.getByTestId('nav-profile').click();
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.locator('.main-section__header')).toHaveText('Profil');

    await page.getByTestId('nav-messaging').click();
    await expect(page).toHaveURL(/\/messaging$/);

    await page.getByTestId('nav-home').click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test('la section active est marquée dans la sidebar', async ({ page }) => {
    await page.getByTestId('nav-skills').click();
    await expect(page.getByTestId('nav-skills')).toHaveClass(
      /sidebar-nav__link--active/
    );
    await expect(page.getByTestId('nav-home')).not.toHaveClass(
      /sidebar-nav__link--active/
    );
  });

  test('une URL inconnue ramène à la landing', async ({ page }) => {
    await page.goto('/nimporte-quoi');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.auth-landing')).toBeVisible();
  });
});
