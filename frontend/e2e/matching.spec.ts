import { test, expect } from '@playwright/test';
import { installApiMocks, loginViaForm, mockMatches } from './fixtures';

test.describe('Matching', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page);
    await loginViaForm(page);
    await page.getByTestId('nav-matches').click();
  });

  test("affiche les matchs retournés par l'API", async ({ page }) => {
    await expect(page.locator('.match-row')).toHaveCount(
      mockMatches.topMatches.length
    );
    await expect(page.locator('.match-row').first()).toContainText('Camille');
    await expect(page.locator('.match-row').first()).toContainText('100%');
  });

  test('filtrer par ville déclenche une requête avec le paramètre city', async ({
    page,
  }) => {
    const requestPromise = page.waitForRequest(
      request =>
        request.url().includes('/api/matches/me') &&
        request.url().includes('city=Lyon')
    );

    await page.locator('input[aria-label="Ville"]').fill('Lyon');

    await requestPromise;
  });

  test('le bouton Contacter ouvre la messagerie', async ({ page }) => {
    await page.getByRole('button', { name: 'Contacter' }).first().click();

    await expect(page).toHaveURL(/\/messaging$/);
    await expect(page.locator('.conv-list')).toBeVisible();
  });
});
