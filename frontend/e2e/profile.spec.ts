import { test, expect } from '@playwright/test';
import { installApiMocks, loginViaForm, mockUser } from './fixtures';

test.describe('Profil', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page);
    await loginViaForm(page);
    await page.getByTestId('nav-profile').click();
  });

  test('affiche les informations du profil connecté', async ({ page }) => {
    await expect(page.locator('.profile-header__name')).toHaveText(
      mockUser.name
    );
    await expect(page.locator('.profile-hero__chip').first()).toContainText(
      'Paris'
    );
  });

  test('le formulaire de profil est prérempli', async ({ page }) => {
    await expect(page.locator('.profile-form input').first()).toHaveValue(
      mockUser.profile.city
    );
  });

  test('les compteurs de compétences affichent les listes parsées', async ({
    page,
  }) => {
    await expect(
      page.locator('.profile-hero__stat--offers .profile-hero__stat-value')
    ).toHaveText('2');
    await expect(
      page.locator('.profile-hero__stat--needs .profile-hero__stat-value')
    ).toHaveText('1');
  });
});
