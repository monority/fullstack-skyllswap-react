import { test, expect } from '@playwright/test';
import { installApiMocks, loginViaForm } from './fixtures';

const MOBILE = { width: 375, height: 667 };
const TABLET = { width: 768, height: 1024 };
const DESKTOP = { width: 1280, height: 800 };

test.describe('Responsive', () => {
  test('mobile 375px : la landing est utilisable sans débordement horizontal', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await installApiMocks(page);
    await page.goto('/');

    await expect(page.locator('.auth-form')).toBeVisible();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('mobile 375px : le dashboard empile sidebar et contenu', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await installApiMocks(page);
    await loginViaForm(page);

    await expect(page.getByTestId('nav-messaging')).toBeVisible();
    await expect(page.locator('.dashboard-main')).toBeVisible();
  });

  test('tablette et desktop : la landing se rend', async ({ page }) => {
    await installApiMocks(page);

    await page.setViewportSize(TABLET);
    await page.goto('/');
    await expect(page.locator('.auth-landing')).toBeVisible();

    await page.setViewportSize(DESKTOP);
    await expect(page.locator('.auth-landing')).toBeVisible();
  });
});
