import { test, expect } from '@playwright/test';

test.describe('Game Filtering Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for games grid to be visible
    await expect(page.getByTestId('games-grid')).toBeVisible();
  });

  test('should display filter dropdowns on the homepage', async ({ page }) => {
    await test.step('Verify filter container is visible', async () => {
      await expect(page.getByTestId('game-filters')).toBeVisible();
    });

    await test.step('Verify category filter dropdown exists', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await expect(categoryFilter).toBeVisible();
      await expect(page.getByLabel('Category')).toBeVisible();
    });

    await test.step('Verify publisher filter dropdown exists', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      await expect(publisherFilter).toBeVisible();
      await expect(page.getByLabel('Publisher')).toBeVisible();
    });
  });

  test('should filter games by category', async ({ page }) => {
    let initialGameCount: number;

    await test.step('Get initial game count', async () => {
      const gameCards = page.getByTestId('game-card');
      initialGameCount = await gameCards.count();
      expect(initialGameCount).toBeGreaterThan(0);
    });

    await test.step('Select a category from the dropdown', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      // Get the first non-empty option
      const options = categoryFilter.locator('option');
      const optionCount = await options.count();
      expect(optionCount).toBeGreaterThan(1); // Should have "All Categories" + at least one category
      
      // Select the second option (first actual category)
      const secondOption = options.nth(1);
      const categoryValue = await secondOption.getAttribute('value');
      await categoryFilter.selectOption(categoryValue!);
    });

    await test.step('Verify games are filtered', async () => {
      // Wait for the grid to update
      const gameCards = page.getByTestId('game-card');
      // Filtered count should be less than or equal to initial count
      const filteredCount = await gameCards.count();
      expect(filteredCount).toBeLessThanOrEqual(initialGameCount);
    });

    await test.step('Verify URL is updated with category filter', async () => {
      await expect(page).toHaveURL(/category_id=\d+/);
    });
  });

  test('should filter games by publisher', async ({ page }) => {
    let initialGameCount: number;

    await test.step('Get initial game count', async () => {
      const gameCards = page.getByTestId('game-card');
      initialGameCount = await gameCards.count();
      expect(initialGameCount).toBeGreaterThan(0);
    });

    await test.step('Select a publisher from the dropdown', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      const options = publisherFilter.locator('option');
      const optionCount = await options.count();
      expect(optionCount).toBeGreaterThan(1);
      
      const secondOption = options.nth(1);
      const publisherValue = await secondOption.getAttribute('value');
      await publisherFilter.selectOption(publisherValue!);
    });

    await test.step('Verify games are filtered', async () => {
      const gameCards = page.getByTestId('game-card');
      const filteredCount = await gameCards.count();
      expect(filteredCount).toBeLessThanOrEqual(initialGameCount);
    });

    await test.step('Verify URL is updated with publisher filter', async () => {
      await expect(page).toHaveURL(/publisher_id=\d+/);
    });
  });

  test('should filter games by both category and publisher', async ({ page }) => {
    await test.step('Select a category', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      const options = categoryFilter.locator('option');
      const secondOption = options.nth(1);
      const categoryValue = await secondOption.getAttribute('value');
      await categoryFilter.selectOption(categoryValue!);
    });

    await test.step('Select a publisher', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      const options = publisherFilter.locator('option');
      const secondOption = options.nth(1);
      const publisherValue = await secondOption.getAttribute('value');
      await publisherFilter.selectOption(publisherValue!);
    });

    await test.step('Verify URL contains both filters', async () => {
      await expect(page).toHaveURL(/category_id=\d+/);
      await expect(page).toHaveURL(/publisher_id=\d+/);
    });
  });

  test('should clear filters when clicking clear button', async ({ page }) => {
    await test.step('Apply a category filter', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      const options = categoryFilter.locator('option');
      const secondOption = options.nth(1);
      const categoryValue = await secondOption.getAttribute('value');
      await categoryFilter.selectOption(categoryValue!);
    });

    await test.step('Verify clear button appears', async () => {
      await expect(page.getByTestId('clear-filters-button')).toBeVisible();
    });

    await test.step('Click clear filters button', async () => {
      await page.getByTestId('clear-filters-button').click();
    });

    await test.step('Verify filters are cleared', async () => {
      // Category filter should be back to "All Categories"
      const categoryFilter = page.getByTestId('category-filter');
      await expect(categoryFilter).toHaveValue('');
      
      // Clear button should be hidden
      await expect(page.getByTestId('clear-filters-button')).not.toBeVisible();
    });

    await test.step('Verify URL no longer contains filter params', async () => {
      await expect(page).not.toHaveURL(/category_id=/);
      await expect(page).not.toHaveURL(/publisher_id=/);
    });
  });

  test('should show empty state when no games match filters', async ({ page }) => {
    await test.step('Navigate to page with filter that returns no games', async () => {
      // Use a very high ID that won't exist in the database
      await page.goto('/?category_id=99999');
    });

    await test.step('Verify empty state message is shown', async () => {
      const emptyState = page.getByText(/No games match the selected filters/i);
      await expect(emptyState).toBeVisible();
    });

    await test.step('Verify games grid is not visible', async () => {
      const gamesGrid = page.getByTestId('games-grid');
      await expect(gamesGrid).not.toBeVisible();
    });
  });

  test('should load filters from URL on page load', async ({ page }) => {
    await test.step('Navigate to page with filter params', async () => {
      await page.goto('/?category_id=1');
    });

    await test.step('Verify filter is pre-selected', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await expect(categoryFilter).toHaveValue('1');
    });

    await test.step('Verify clear button is visible', async () => {
      await expect(page.getByTestId('clear-filters-button')).toBeVisible();
    });
  });
});
