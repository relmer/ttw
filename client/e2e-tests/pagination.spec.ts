import { test, expect } from '@playwright/test';

test.describe('Pagination Feature', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('displays pagination when more than one page of games', async ({ page }) => {
        await test.step('Wait for games to load', async () => {
            await expect(page.getByTestId('games-grid')).toBeVisible();
        });

        await test.step('Verify pagination is visible', async () => {
            const pagination = page.getByTestId('pagination');
            await expect(pagination).toBeVisible();
        });

        await test.step('Verify pagination has page buttons', async () => {
            await expect(page.getByTestId('pagination-page-1')).toBeVisible();
            await expect(page.getByTestId('pagination-page-2')).toBeVisible();
        });

        await test.step('Verify prev/next buttons exist', async () => {
            await expect(page.getByTestId('pagination-prev')).toBeVisible();
            await expect(page.getByTestId('pagination-next')).toBeVisible();
        });
    });

    test('page 1 button is highlighted by default', async ({ page }) => {
        await test.step('Wait for pagination to load', async () => {
            await expect(page.getByTestId('pagination')).toBeVisible();
        });

        await test.step('Verify page 1 is current', async () => {
            const page1Button = page.getByTestId('pagination-page-1');
            await expect(page1Button).toHaveAttribute('aria-current', 'page');
        });
    });

    test('previous button is disabled on page 1', async ({ page }) => {
        await test.step('Wait for pagination to load', async () => {
            await expect(page.getByTestId('pagination')).toBeVisible();
        });

        await test.step('Verify prev button is disabled', async () => {
            const prevButton = page.getByTestId('pagination-prev');
            await expect(prevButton).toBeDisabled();
        });
    });

    test('clicking next button navigates to page 2', async ({ page }) => {
        await test.step('Wait for pagination to load', async () => {
            await expect(page.getByTestId('pagination')).toBeVisible();
        });

        await test.step('Click next button', async () => {
            await page.getByTestId('pagination-next').click();
        });

        await test.step('Verify page 2 is now current', async () => {
            const page2Button = page.getByTestId('pagination-page-2');
            await expect(page2Button).toHaveAttribute('aria-current', 'page');
        });

        await test.step('Verify URL updated with page param', async () => {
            await expect(page).toHaveURL(/page=2/);
        });
    });

    test('clicking page number navigates to that page', async ({ page }) => {
        await test.step('Wait for pagination to load', async () => {
            await expect(page.getByTestId('pagination')).toBeVisible();
        });

        await test.step('Click page 2 button', async () => {
            await page.getByTestId('pagination-page-2').click();
        });

        await test.step('Verify page 2 is current', async () => {
            const page2Button = page.getByTestId('pagination-page-2');
            await expect(page2Button).toHaveAttribute('aria-current', 'page');
        });

        await test.step('Verify prev button is now enabled', async () => {
            const prevButton = page.getByTestId('pagination-prev');
            await expect(prevButton).not.toBeDisabled();
        });
    });

    test('previous button navigates back', async ({ page }) => {
        await test.step('Navigate to page 2', async () => {
            await page.goto('/?page=2');
            await expect(page.getByTestId('pagination')).toBeVisible();
        });

        await test.step('Click prev button', async () => {
            await page.getByTestId('pagination-prev').click();
        });

        await test.step('Verify back on page 1', async () => {
            const page1Button = page.getByTestId('pagination-page-1');
            await expect(page1Button).toHaveAttribute('aria-current', 'page');
        });
    });

    test('page state persists in URL', async ({ page }) => {
        await test.step('Navigate directly to page 2', async () => {
            await page.goto('/?page=2');
        });

        await test.step('Verify page 2 is active', async () => {
            await expect(page.getByTestId('pagination')).toBeVisible();
            const page2Button = page.getByTestId('pagination-page-2');
            await expect(page2Button).toHaveAttribute('aria-current', 'page');
        });
    });

    test('filter change resets to page 1', async ({ page }) => {
        await test.step('Navigate to page 2', async () => {
            await page.goto('/?page=2');
            await expect(page.getByTestId('pagination-page-2')).toHaveAttribute('aria-current', 'page');
        });

        await test.step('Apply a filter', async () => {
            const categorySelect = page.getByLabel('Category');
            await categorySelect.selectOption({ index: 1 });
        });

        await test.step('Verify reset to page 1 or pagination hidden', async () => {
            // After filtering, either we're on page 1 or pagination is hidden (single page)
            const pagination = page.getByTestId('pagination');
            const page1Button = page.getByTestId('pagination-page-1');
            
            // Wait for games to reload
            await expect(page.getByTestId('games-grid')).toBeVisible();
            
            // URL should not have page=2 anymore
            await expect(page).not.toHaveURL(/page=2/);
        });
    });

    test('pagination has accessible labels', async ({ page }) => {
        await test.step('Wait for pagination to load', async () => {
            await expect(page.getByTestId('pagination')).toBeVisible();
        });

        await test.step('Verify navigation has aria-label', async () => {
            const nav = page.locator('nav[aria-label="Pagination"]');
            await expect(nav).toBeVisible();
        });

        await test.step('Verify prev button has aria-label', async () => {
            const prevButton = page.getByTestId('pagination-prev');
            await expect(prevButton).toHaveAttribute('aria-label', 'Go to previous page');
        });

        await test.step('Verify next button has aria-label', async () => {
            const nextButton = page.getByTestId('pagination-next');
            await expect(nextButton).toHaveAttribute('aria-label', 'Go to next page');
        });

        await test.step('Verify page buttons have aria-labels', async () => {
            const page1Button = page.getByTestId('pagination-page-1');
            await expect(page1Button).toHaveAttribute('aria-label', 'Go to page 1');
        });
    });

    test('different games shown on different pages', async ({ page }) => {
        let page1FirstGame: string;
        
        await test.step('Get first game title on page 1', async () => {
            await expect(page.getByTestId('games-grid')).toBeVisible();
            const firstTitle = page.getByTestId('game-title').first();
            await expect(firstTitle).toBeVisible();
            page1FirstGame = await firstTitle.textContent() ?? '';
        });

        await test.step('Navigate to page 2', async () => {
            await page.getByTestId('pagination-page-2').click();
            await expect(page.getByTestId('pagination-page-2')).toHaveAttribute('aria-current', 'page');
        });

        await test.step('Verify first game on page 2 is different', async () => {
            const firstTitle = page.getByTestId('game-title').first();
            await expect(firstTitle).toBeVisible();
            const page2FirstGame = await firstTitle.textContent();
            expect(page2FirstGame).not.toBe(page1FirstGame);
        });
    });
});
