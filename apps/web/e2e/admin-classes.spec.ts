import { expect, type Page, test } from '@playwright/test';

// The admin class journey against the development mock (lib/api/mock).
// Titles are neutral test labels: no academic content (CLAUDE.md rule 1).

const STREAM_ID = '0123456789abcdef0123456789abcdef';

/** The entry for one class on Overview or Classes (table or phone list, whichever shows). */
function entry(page: Page, title: string) {
  return page.getByTestId('class-entry').filter({ visible: true }).filter({ hasText: title });
}

async function startNewClass(page: Page, title: string) {
  await page.goto('/en/admin/classes/new');
  await expect(page.getByRole('heading', { level: 1, name: 'Add class' })).toBeVisible();
  await page.getByLabel('Title', { exact: true }).fill(title);
}

test('a draft survives a refresh, is published, and both screens show it', async ({ page }) => {
  const title = 'E2E journey class';

  // Create a draft with only a title.
  await page.goto('/en/admin');
  await page.getByRole('main').getByRole('link', { name: 'Add class' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Add class' })).toBeVisible();
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('main').getByRole('status')).toContainText('Draft saved.');
  await expect(page).toHaveURL(/\/en\/admin\/classes\/[0-9a-f-]{36}$/);

  // Refresh: the draft is still there, and it is now an edit.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Edit class' })).toBeVisible();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue(title);
  await expect(page.getByRole('main').getByText('Draft', { exact: true })).toBeVisible();

  // Complete it and publish.
  await page.getByLabel('Subject', { exact: true }).selectOption({ label: 'Fiqh (year 1)' });
  await page.getByRole('radio', { name: 'Video' }).check();
  await page.getByLabel('Media reference').fill(STREAM_ID);
  await page.getByRole('radio', { name: /Enrolled students/ }).check();
  await page.getByRole('button', { name: 'Publish class' }).click();
  await expect(page.getByRole('main').getByRole('status')).toContainText('Class published.');
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible();

  // Classes, reached in the app: the cached list was updated by the save.
  await page
    .getByRole('main')
    .getByRole('status')
    .getByRole('link', { name: 'Back to classes' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Classes' })).toBeVisible();
  const row = entry(page, title);
  await expect(row).toContainText('Published');
  await expect(row).toContainText('Fiqh (year 1)');
  await expect(row).toContainText('Video');
  await expect(row).toContainText('Enrolled students');

  // The status filter agrees.
  const statusFilter = page.getByRole('group', { name: 'Status' });
  await statusFilter.getByText('Published').click();
  await expect(page.getByRole('radio', { name: /^Published/ })).toBeChecked();
  await expect(entry(page, title)).toHaveCount(1);
  await statusFilter.getByText('Drafts').click();
  await expect(entry(page, title)).toHaveCount(0);

  // Overview, freshly loaded: same status.
  await page.goto('/en/admin');
  await expect(entry(page, title)).toContainText('Published');
  await expect(entry(page, title)).toContainText('Fiqh (year 1)');
});

test('a class without media cannot be published', async ({ page }) => {
  const title = 'E2E class without media';
  await startNewClass(page, title);
  await page.getByLabel('Subject', { exact: true }).selectOption({ label: 'Fiqh (year 1)' });
  await page.getByRole('radio', { name: /Free/ }).check();

  await page.getByRole('button', { name: 'Publish class' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'To publish this class, fix: Media reference.',
  );
  await expect(page.getByText('Enter the media reference.')).toBeVisible();
  await expect(page.getByLabel('Media reference')).toHaveAttribute('aria-invalid', 'true');
  await expect(page).toHaveURL(/\/admin\/classes\/new$/);

  // A malformed reference is refused too, with a reason.
  await page.getByLabel('Media reference').fill('not-a-stream-id');
  await page.getByRole('button', { name: 'Publish class' }).click();
  await expect(
    page.getByText('This is not a Cloudflare Stream video ID.', { exact: false }),
  ).toBeVisible();

  // Nothing was saved.
  await page.goto('/en/admin/classes');
  await expect(page.getByTestId('class-entry').filter({ visible: true }).first()).toBeVisible();
  await expect(entry(page, title)).toHaveCount(0);
});

test('a draft needs a title, and nothing else', async ({ page }) => {
  await page.goto('/en/admin/classes/new');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'To save this draft, fix: Title.',
  );
  await expect(page.getByText('Enter a title.')).toBeVisible();
});

test('a failed save keeps the form, and a retry works', async ({ page }) => {
  const title = 'E2E class saved on retry';
  await startNewClass(page, title);
  await page.getByLabel('Make saving fail').check();

  await page.getByRole('button', { name: 'Save draft' }).click();
  const alert = page.getByRole('main').getByRole('alert');
  await expect(alert).toContainText('The class was not saved.');
  await expect(alert).toContainText('MOCK_SAVE_FAILED');
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue(title);
  await expect(page).toHaveURL(/\/admin\/classes\/new$/);

  await page.getByLabel('Make saving fail').uncheck();
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('main').getByRole('status')).toContainText('Draft saved.');
  await expect(alert).toBeEmpty();
});

test('Classes searches titles', async ({ page }) => {
  await page.goto('/en/admin/classes');
  await page.getByLabel('Search by title').fill('tasawwuf');
  await expect(page.getByTestId('class-entry').filter({ visible: true })).toHaveCount(1);
  await expect(page.getByText('Showing 1 of 7')).toBeVisible();

  await page.getByLabel('Search by title').fill('no such class');
  await expect(page.getByText('No classes match')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search and filter' }).click();
  await expect(page.getByTestId('class-entry').filter({ visible: true })).toHaveCount(7);
});

test('with no classes, Overview and Classes say how to start', async ({ page }) => {
  await page.goto('/en/admin');
  await page.getByRole('button', { name: 'Remove all classes' }).click();
  await expect(page.getByText('No classes yet')).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Add class' })).not.toHaveCount(0);

  await page.goto('/en/admin/classes');
  await expect(page.getByText('No classes yet')).toBeVisible();
});
