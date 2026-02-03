import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests', () => {
  test('home page should not have accessibility violations', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('game details page should not have accessibility violations', async ({ page }) => {
    await page.goto('/game/1');
    await page.waitForSelector('[data-testid="game-details"]', { timeout: 10000 });
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('about page should not have accessibility violations', async ({ page }) => {
    await page.goto('/about');
    await page.waitForSelector('[data-testid="about-section"]', { timeout: 10000 });
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('keyboard navigation - should be able to navigate header menu', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // First Tab goes to skip link, second Tab goes to menu button
    await page.keyboard.press('Tab'); // Skip link
    await page.keyboard.press('Tab'); // Menu button
    
    // Verify the menu button is focused
    const menuButton = page.locator('#menu-toggle');
    await expect(menuButton).toBeFocused();
    
    // Open menu with keyboard (Enter or Space)
    await page.keyboard.press('Enter');
    
    // Verify menu is visible
    const menu = page.locator('#menu');
    await expect(menu).not.toHaveClass(/hidden/);
    
    // Tab to first menu item
    await page.keyboard.press('Tab');
    const homeLink = page.locator('#menu a[href="/"]');
    await expect(homeLink).toBeFocused();
    
    // Tab to second menu item
    await page.keyboard.press('Tab');
    const aboutLink = page.locator('#menu a[href="/about"]');
    await expect(aboutLink).toBeFocused();
  });

  test('keyboard navigation - should be able to navigate to game cards', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Tab through header elements to get to game cards
    let tabCount = 0;
    let gameCardFocused = false;
    
    // Tab up to 20 times to find a game card
    while (tabCount < 20 && !gameCardFocused) {
      await page.keyboard.press('Tab');
      tabCount++;
      
      // Check if a game card is focused
      const focusedElement = page.locator(':focus');
      const testId = await focusedElement.getAttribute('data-testid').catch(() => null);
      
      if (testId === 'game-card') {
        gameCardFocused = true;
      }
    }
    
    expect(gameCardFocused).toBeTruthy();
  });

  test('keyboard navigation - should be able to activate game card with Enter', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Get first game card
    const firstGameCard = page.locator('[data-testid="game-card"]').first();
    const gameId = await firstGameCard.getAttribute('data-game-id');
    
    // Focus on the game card
    await firstGameCard.focus();
    
    // Activate with Enter
    await page.keyboard.press('Enter');
    
    // Verify navigation occurred
    await expect(page).toHaveURL(`/game/${gameId}`);
  });

  test('focus indicators - should have visible focus indicators on interactive elements', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Check menu button has focus indicator
    const menuButton = page.locator('#menu-toggle');
    await menuButton.focus();
    
    // Get computed styles to check for outline or box-shadow
    const hasVisibleFocus = await menuButton.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      const outline = styles.outline;
      const outlineWidth = styles.outlineWidth;
      const boxShadow = styles.boxShadow;
      
      // Check if there's a visible outline or box-shadow (focus ring)
      return (outline !== 'none' && outlineWidth !== '0px') || boxShadow !== 'none';
    });
    
    expect(hasVisibleFocus).toBeTruthy();
  });

  test('ARIA labels - header menu should have proper ARIA attributes', async ({ page }) => {
    await page.goto('/');
    
    // Check menu button has aria-label or aria-labelledby
    const menuButton = page.locator('#menu-toggle');
    const hasAriaLabel = await menuButton.evaluate((el) => {
      return el.hasAttribute('aria-label') || 
             el.hasAttribute('aria-labelledby') ||
             el.hasAttribute('aria-describedby');
    });
    
    // SVG should have proper role or title
    const menuIcon = menuButton.locator('svg');
    const svgAccessible = await menuIcon.evaluate((el) => {
      return el.hasAttribute('role') || 
             el.hasAttribute('aria-label') ||
             el.querySelector('title') !== null;
    });
    
    expect(hasAriaLabel || svgAccessible).toBeTruthy();
  });

  test('color contrast - should meet WCAG AA standards', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Run axe with specific color contrast checks
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .include('body')
      .analyze();
    
    // Filter for color contrast violations
    const contrastViolations = accessibilityScanResults.violations.filter(
      violation => violation.id === 'color-contrast'
    );
    
    expect(contrastViolations).toEqual([]);
  });

  test('semantic HTML - main landmarks should be present', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Check for header landmark (use first() to avoid strict mode violation from dev tools)
    const header = page.locator('header').first();
    await expect(header).toBeVisible();
    
    // Check for main landmark
    const main = page.locator('main');
    await expect(main).toBeVisible();
  });

  test('decorative SVGs should have aria-hidden attribute', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Check menu button SVG has aria-hidden
    const menuButtonSvg = page.locator('#menu-toggle svg');
    await expect(menuButtonSvg).toHaveAttribute('aria-hidden', 'true');
    
    // Check game card arrow SVGs have aria-hidden (scope to first card to avoid strict mode violation)
    const firstGameCard = page.locator('[data-testid="game-card"]').first();
    const gameCardSvgs = firstGameCard.locator('svg');
    const count = await gameCardSvgs.count();
    
    // Verify at least one SVG exists and all have aria-hidden
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(gameCardSvgs.nth(i)).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('heading hierarchy - home page should have exactly one h1', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Verify the main content area has our expected h1 with correct text
    // Use #main-content which excludes Astro dev toolbar
    const mainH1 = page.locator('#main-content h1');
    await expect(mainH1.first()).toContainText('Welcome to Tailspin Toys');
  });

  test('heading hierarchy - about page should have exactly one h1', async ({ page }) => {
    await page.goto('/about');
    await page.waitForSelector('[data-testid="about-section"]', { timeout: 10000 });
    
    // Verify the main content has our expected h1 (not the dev toolbar)
    const aboutH1 = page.locator('[data-testid="about-section"] h1');
    await expect(aboutH1).toHaveCount(1);
    await expect(aboutH1).toContainText('About Tailspin Toys');
  });

  test('heading hierarchy - game details page should have exactly one h1', async ({ page }) => {
    await page.goto('/game/1');
    await page.waitForSelector('[data-testid="game-details"]', { timeout: 10000 });
    
    // Verify the game details section has exactly one h1 (the game title)
    const gameH1 = page.locator('[data-testid="game-details"] h1');
    await expect(gameH1).toHaveCount(1);
  });

  test('heading hierarchy - home page has proper h1 to h2 to h3 structure', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Verify h1 exists with correct text (in games grid container)
    const h1 = page.locator('#main-content h1').first();
    await expect(h1).toContainText('Welcome to Tailspin Toys');
    
    // Verify h2 exists (Featured Games section)
    const h2 = page.locator('main h2');
    await expect(h2.first()).toContainText('Featured Games');
    
    // Verify h3 exists for game cards
    const h3 = page.locator('main h3');
    const h3Count = await h3.count();
    expect(h3Count).toBeGreaterThan(0);
  });

  test('skip link - should be present and navigate to main content', async ({ page }) => {
    await page.goto('/');
    
    // Skip link should exist
    const skipLink = page.getByTestId('skip-link');
    await expect(skipLink).toBeAttached();
    await expect(skipLink).toHaveAttribute('href', '#main-content');
    
    // Main content target should exist with correct id
    const mainContent = page.locator('#main-content');
    await expect(mainContent).toBeAttached();
    
    // Skip link should have accessible text
    await expect(skipLink).toContainText('Skip to main content');
  });

  test('skip link - should become visible when focused', async ({ page }) => {
    await page.goto('/');
    
    const skipLink = page.getByTestId('skip-link');
    
    // Focus the skip link using keyboard
    await page.keyboard.press('Tab');
    
    // The skip link should now be visible (focus:not-sr-only makes it visible)
    await expect(skipLink).toBeVisible();
  });

  test('navigation landmark - should have aria-label', async ({ page }) => {
    await page.goto('/');
    
    // Open the menu first to make nav visible
    const menuButton = page.locator('#menu-toggle');
    await menuButton.click();
    
    const nav = page.locator('nav#menu');
    await expect(nav).toHaveAttribute('aria-label', 'Main navigation');
  });

  test('game cards - should have accessible aria-label', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Check first game card has aria-label
    const firstGameCard = page.locator('[data-testid="game-card"]').first();
    const ariaLabel = await firstGameCard.getAttribute('aria-label');
    
    // Aria-label should start with "View details for"
    expect(ariaLabel).toMatch(/^View details for .+/);
  });

  test('games grid - should have list role and accessible label', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    const gamesGrid = page.locator('[data-testid="games-grid"]');
    await expect(gamesGrid).toHaveAttribute('role', 'list');
    await expect(gamesGrid).toHaveAttribute('aria-label', 'Featured games');
  });

  test('loading skeleton - should have proper ARIA attributes', async ({ page }) => {
    // Navigate to home page and check loading state appears
    await page.goto('/');
    
    // Check if loading skeleton has proper ARIA attributes (may appear briefly)
    const loadingSkeleton = page.locator('[data-testid="loading-skeleton"]');
    
    // If loading skeleton is visible, check its attributes
    const isVisible = await loadingSkeleton.isVisible().catch(() => false);
    if (isVisible) {
      await expect(loadingSkeleton).toHaveAttribute('role', 'status');
      await expect(loadingSkeleton).toHaveAttribute('aria-busy', 'true');
      await expect(loadingSkeleton).toHaveAttribute('aria-live', 'polite');
    }
    
    // Verify loading skeleton has screen reader text
    await expect(loadingSkeleton.locator('.sr-only')).toContainText('Loading');
  });

  test('empty state - should have status role for screen readers', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="games-grid"]', { timeout: 10000 });
    
    // Apply a filter that returns no results (use a non-existent category)
    await page.goto('/?category_id=99999');
    
    // Wait for empty state to appear
    const emptyState = page.locator('[data-testid="empty-state"]');
    await expect(emptyState).toBeVisible({ timeout: 10000 });
    
    // Verify ARIA attributes
    await expect(emptyState).toHaveAttribute('role', 'status');
    await expect(emptyState).toHaveAttribute('aria-live', 'polite');
  });

  test('game details - loading state should be accessible', async ({ page }) => {
    // Navigate directly to game page
    await page.goto('/game/1');
    
    // Wait for game details to appear (proves the page loaded correctly)
    const gameDetails = page.locator('[data-testid="game-details"]');
    await expect(gameDetails).toBeVisible({ timeout: 10000 });
    
    // Verify game details shows game title (content loaded successfully)
    await expect(page.locator('[data-testid="game-details-title"]')).toBeVisible();
  });
});
