import { test, expect } from '@playwright/test';
import { installApiMocks, loginViaForm, mockUser } from './fixtures';

test.describe('Profil', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page);
    await loginViaForm(page);
    await page.getByTestId('nav-profile').click();
  });

  test('affiche les informations du profil connecté', async ({ page }) => {
    await expect(
      page.locator('.sidebar-identity .profile-header__name')
    ).toHaveText(mockUser.name);
    await expect(page.locator('.profile-hero__chip').first()).toContainText(
      'Paris'
    );
  });

  test('le formulaire de profil est prérempli', async ({ page }) => {
    await expect(page.locator('#profile-city')).toHaveValue(
      mockUser.profile.city
    );
  });

  test('les compétences du profil apparaissent en chips', async ({ page }) => {
    const chips = page.locator('.skills-picker__chip');
    await expect(chips).toHaveCount(3);
    await expect(chips.first()).toContainText('React');
    await expect(chips.nth(1)).toContainText('Node.js');
    await expect(chips.nth(2)).toContainText('Design UI');
  });

  test('les compteurs de compétences reflètent les listes', async ({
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
