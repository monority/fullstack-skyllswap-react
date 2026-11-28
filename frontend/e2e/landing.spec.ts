import { test, expect } from '@playwright/test';
import { installApiMocks } from './fixtures';

test.describe('Landing — contenu de persuasion', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page);
    await page.goto('/');
  });

  test('affiche les compteurs publics de la plateforme', async ({ page }) => {
    const stats = page.locator('.landing-stats');
    await expect(stats).toBeVisible();
    await expect(stats).toContainText('42');
    await expect(stats).toContainText('membres');
    await expect(stats).toContainText('compétences');
    await expect(stats).toContainText('échanges en cours');
  });

  test('explique comment ça marche en 3 étapes', async ({ page }) => {
    const steps = page.locator('.landing-step');
    await expect(steps).toHaveCount(3);
    await expect(page.locator('.landing-step__title').first()).toHaveText(
      'Crée ton profil'
    );
    await expect(page.locator('.landing-step__title').last()).toHaveText(
      'Échange, en vrai'
    );
  });

  test('montre un exemple concret d’échange', async ({ page }) => {
    const example = page.locator('.landing-example');
    await expect(example).toBeVisible();
    await expect(example).toContainText('Marie');
    await expect(example).toContainText('React');
    await expect(example).toContainText('Photographie');
    await expect(page.locator('.landing-example__hint')).toContainText(
      'Exemple illustratif'
    );
  });

  test('propose une FAQ dépliable', async ({ page }) => {
    const items = page.locator('.landing-faq__item');
    await expect(items).toHaveCount(4);

    const first = items.first();
    await first.locator('summary').click();
    await expect(first.locator('p')).toBeVisible();
  });

  test('le module « Statut du serveur » a bien disparu', async ({ page }) => {
    await expect(page.locator('.auth-health-module')).toHaveCount(0);
  });
});
