import { test, expect } from '@playwright/test';

test.describe('Landing page', () => {
  test('leads into the game and back', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Count it, see it, solve it\./);
    await page.getByRole('link', { name: 'Play now' }).first().click();
    await expect(page.getByTestId('concrete-mode-view')).toBeVisible();
    await page.getByRole('link', { name: 'Kitten Math home' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Count it/);
  });

  test('has no sideways scroll on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const path of ['/', '/play/']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBe(0);
    }
  });

  test('opens both pages offline after the first visit', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await context.setOffline(true);
    await page.goto('/play/');
    await expect(page.getByTestId('concrete-mode-view')).toBeVisible();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
