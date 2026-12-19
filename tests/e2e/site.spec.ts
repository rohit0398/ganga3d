import { test, expect } from '@playwright/test';
test('site navigation, gallery keyboard access and quote context', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Good ideas');
  await page.goto('/products/artish-300-pro');
  await page.getByRole('link', { name: 'Enquire about this product' }).click();
  await expect(page.getByLabel('What can we help with?')).toHaveValue('equipment');
  await expect(page.getByLabel('Product of interest')).toHaveValue('artish-300-pro');
  await page.goto('/gallery');
  const trigger = page.getByRole('button', { name: 'View Custom locating fixture' });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
test('local contact submission and actionable validation', async ({ page }) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByText('Please enter your name.')).toBeVisible();
  await page.getByLabel('Your name').fill('Local test customer');
  await page.getByLabel('Email address').fill('test@example.com');
  await page
    .getByLabel('How can we help?')
    .fill('Please discuss a prototype for a fit and assembly check.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('heading', { name: 'Local test enquiry saved.' })).toBeVisible();
});
test('all content routes render without missing assets', async ({ page }) => {
  for (const route of [
    '/about',
    '/services',
    '/services/fdm',
    '/services/sla',
    '/services/sls',
    '/services/mjp',
    '/products',
    '/products/form-4',
    '/products/artish-700',
    '/products/bx-1200',
    '/products/peel-3',
    '/case-studies',
    '/case-studies/manufacturing-fixture',
    '/case-studies/functional-prototype',
    '/case-studies/detailed-presentation-model',
    '/blog',
    '/blog/infinity-cube',
    '/blog/prepare-files-for-a-quote',
    '/blog/3d-printed-jigs-and-fixtures',
    '/blog/choosing-a-3d-printing-process',
    '/privacy',
    '/terms',
  ]) {
    await page.goto(route);
    await expect(page.locator('main h1')).toBeVisible();
  }
});
