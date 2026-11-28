import { test, expect } from '@playwright/test';
import { installApiMocks, loginViaForm, mockConversations } from './fixtures';

test.describe('Messagerie', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page);
    await loginViaForm(page);
    await page.getByTestId('nav-messaging').click();
  });

  test('liste les conversations', async ({ page }) => {
    await expect(page.locator('.conv-item')).toHaveCount(
      mockConversations.length
    );
    await expect(page.locator('.conv-item').first()).toContainText('Camille');
  });

  test('ouvrir une conversation affiche ses messages', async ({ page }) => {
    await page.locator('.conv-item').first().click();

    await expect(page.locator('.msg-bubble')).toHaveCount(1);
    await expect(page.locator('.msg-content')).toContainText(
      'Salut, on échange React contre Design ?'
    );
  });

  test("envoyer un message l'ajoute au fil", async ({ page }) => {
    await page.locator('.conv-item').first().click();

    await page.locator('.message-form input').fill('Message e2e');
    await page.locator('.message-form button[type="submit"]').click();

    await expect(page.locator('.msg-content').last()).toContainText(
      "Message envoyé depuis l'e2e"
    );
  });

  test('affiche les conversations non lues avec un badge', async ({ page }) => {
    await expect(page.locator('.conv-unread-badge').first()).toBeVisible();
  });
});
