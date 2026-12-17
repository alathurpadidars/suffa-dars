import { expect, type Page, test } from '@playwright/test';

// The website, the student area and admin together, on the shared development mock.
// Names, doubts and answers are neutral test placeholders: no academic content
// (CLAUDE.md rule 1), no real people (rule 3).

const FREE_CLASS = 'Sample: free series, part 1';

/** Registers a new student through the sign-in flow, starting on the sign-in page. */
async function register(page: Page, name: string, phone: string) {
  await page.getByLabel('Country code').selectOption('AE');
  await page.getByLabel('Mobile number').fill(phone);
  await page.getByRole('button', { name: 'Send code on WhatsApp' }).click();
  await page.getByLabel('6-digit code').fill('123456');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible();
  await page.getByLabel('Full name').fill(name);
  await page.getByRole('radio', { name: 'Male', exact: true }).check();
  await page.getByRole('button', { name: 'Create my account' }).click();
}

test('the home page introduces SUFFA, the free courses and the full course', async ({ page }) => {
  await page.goto('/en');
  await expect(
    page.getByRole('heading', { level: 1, name: /Study the classical dars kitabs/ }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Two courses, free for life' })).toBeVisible();
  await expect(
    page.locator('#free').getByRole('link', { name: 'Tahseen al-Qira’ah' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The full dars course' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'About SUFFA' })).toBeVisible();
  // Sample prices show only on the development mock; the real fee comes from SUFFA.
  await expect(page.getByText('Sample prices for this preview.', { exact: false })).toBeVisible();

  // A question opens its answer.
  await page.getByText('Is the Women’s course private?').click();
  await expect(page.getByText(/visible only to women students and permitted staff/)).toBeVisible();
});

test('a visitor registers, watches a free class, and gets an answer to a doubt', async ({
  page,
}) => {
  const doubt = 'E2E doubt: placeholder question.';
  const answer = 'E2E answer: placeholder text.';

  // A free class asks the visitor to sign in, then returns to the class.
  await page.goto('/en/free-classes');
  await page.getByRole('link', { name: FREE_CLASS }).click();
  await page.getByRole('link', { name: 'Sign in to watch' }).click();
  await register(page, 'E2E student', '50 000 0101');
  await expect(page).toHaveURL(/\/en\/learn\/classes\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { level: 1, name: FREE_CLASS })).toBeVisible();

  // Ask a doubt on the class.
  await page.getByLabel('Your doubt').fill(doubt);
  await page.getByRole('button', { name: 'Send doubt' }).click();
  await expect(page.getByText('Doubt sent', { exact: true })).toBeVisible();
  await expect(page.getByTestId('my-doubt').filter({ hasText: doubt })).toContainText(
    'Waiting for answer',
  );

  // Admin sees it with the student's name, and answers.
  await page.goto('/en/admin/doubts');
  const entry = page.getByTestId('doubt-entry').filter({ hasText: doubt });
  await expect(entry).toContainText('E2E student');
  await entry.getByRole('link', { name: /Answer/ }).click();
  await page.getByLabel('Your answer').fill(answer);
  await page.getByRole('button', { name: 'Send answer' }).click();
  await expect(page.getByText('Answer sent', { exact: true })).toBeVisible();

  // The student sees the answer.
  await page.goto('/en/learn/doubts');
  const mine = page.getByTestId('my-doubt').filter({ hasText: doubt });
  await expect(mine).toContainText(answer);
  await expect(mine).toContainText('Answered');
});

test('a student joins a free course, and a paid one waits for payment', async ({ page }) => {
  await page.goto('/en/sign-in');
  await register(page, 'E2E course student', '50 000 0102');
  await expect(page.getByRole('heading', { name: /Welcome, E2E course student/ })).toBeVisible();

  await page.goto('/en/courses/free-series');
  await page.getByRole('button', { name: 'Join for free' }).click();
  await expect(page.getByText('You have joined this course')).toBeVisible();

  await page.goto('/en/courses/dars-men-1448');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Application received')).toBeVisible();

  await page.goto('/en/courses/dars-women-1448');
  await expect(page.getByText('This course is for another track')).toBeVisible();

  await page.goto('/en/learn');
  await expect(page.getByText('Sample: free series').first()).toBeVisible();
  await expect(page.getByText('Waiting for payment').first()).toBeVisible();
});

test('admin adds a student, and the student count goes up', async ({ page }) => {
  await page.goto('/en/admin/students');
  await expect(page.getByText('Showing 8 of 8')).toBeVisible();

  await page.getByRole('link', { name: 'Add student' }).click();
  await page.getByRole('button', { name: 'Add student' }).click();
  await expect(page.getByText('Check the highlighted fields')).toBeVisible();

  await page.getByLabel('Full name').fill('E2E student added by the office');
  await page.getByRole('radio', { name: 'Male', exact: true }).check();
  await page.getByLabel('Mobile number').fill('00000 00999');
  await page
    .getByLabel('Course', { exact: true })
    .selectOption({ label: "Dars course: men's track, year 1" });
  await page.getByRole('radio', { name: /Scholarship/ }).check();
  await page.getByRole('button', { name: 'Add student' }).click();

  await expect(page.getByText('Student added', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'E2E student added by the office',
  );
  await expect(page.getByRole('main')).toContainText('Scholarship');

  await page.goto('/en/admin/students');
  await expect(page.getByText('Showing 9 of 9')).toBeVisible();
});

// CLAUDE.md rule 6, seen from the screen. The unit test in lib/api/mock checks the data.
test("without permission, admin shows no women's-track students", async ({ page }) => {
  await page.goto('/en/admin/students');
  await expect(
    page.getByTestId('student-entry').filter({ hasText: "Women's track" }),
  ).not.toHaveCount(0);

  await page.getByLabel("This admin may see the women's track").uncheck();
  await expect(page.getByText("Women's-track students are hidden")).toBeVisible();
  await expect(page.getByTestId('student-entry').first()).toBeVisible();
  await expect(page.getByTestId('student-entry').filter({ hasText: "Women's track" })).toHaveCount(
    0,
  );
  await expect(page.getByRole('group', { name: 'Track' })).toHaveCount(0);
});
