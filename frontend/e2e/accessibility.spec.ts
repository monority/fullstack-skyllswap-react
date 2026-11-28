import { test, expect } from '@playwright/test';
import { installApiMocks } from './fixtures';

test.describe('Accessibilité', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page);
    await page.goto('/');
  });

  test('on peut atteindre le formulaire au clavier', async ({ page }) => {
    await page.locator('input[type="email"]').focus();
    await expect(page.locator('input[type="email"]')).toBeFocused();
  });

  test('les champs du formulaire ont des labels', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]');
    const emailId = await emailInput.getAttribute('id');
    expect(emailId).toBeTruthy();
    await expect(page.locator(`label[for="${emailId}"]`)).toBeVisible();
  });

  test('la navigation du dashboard est labellisée', async ({ page }) => {
    await page.locator('input[type="email"]').fill('nyx@test.com');
    await page.locator('input[type="password"]').fill('password123');
    await page
      .locator('.auth-form')
      .getByRole('button', { name: 'Me connecter' })
      .click();

    const nav = page.locator('nav[aria-label="Navigation"]');
    await expect(nav).toBeVisible();
    await expect(nav.getByTestId('nav-home')).toBeVisible();
  });

  test('le badge de conversation non lue est annoncé', async ({ page }) => {
    await page.locator('input[type="email"]').fill('nyx@test.com');
    await page.locator('input[type="password"]').fill('password123');
    await page
      .locator('.auth-form')
      .getByRole('button', { name: 'Me connecter' })
      .click();
    await page.getByTestId('nav-messaging').click();

    await expect(page.locator('.conv-unread-badge').first()).toHaveAttribute(
      'aria-label',
      'Nouveau message'
    );
  });
});
