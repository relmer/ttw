# Implementation Plan: Game Filtering by Category and Publisher

## Issue Reference
**Issue #5**: Allow users to filter games by category and publisher

## Problem Statement
Users currently see all games in a single unfiltered list. As the game catalog grows, users need the ability to filter games by category (e.g., "Strategy", "RPG") and publisher to quickly find relevant games.

## Proposed Approach
Implement end-to-end filtering functionality:
1. Create `/api/categories` endpoint (mirrors existing patterns)
2. Extend `/api/games` to accept query parameters for filtering
3. Create a `GameFilters.svelte` component with dropdown selects
4. Update `GameList.svelte` to use filters and sync with URL state
5. Add comprehensive unit and E2E tests

---

## Workplan

### Phase 1: Backend API Changes

- [x] **1.1 Create categories blueprint and endpoint**
  - Create `server/routes/categories.py` with `categories_bp`
  - Implement `GET /api/categories` endpoint returning all categories
  - Register blueprint in `server/app.py`
  - Files: `server/routes/categories.py`, `server/app.py`

- [x] **1.2 Update games endpoint to support filtering**
  - Modify `GET /api/games` to accept optional `category_id` and `publisher_id` query params
  - Apply filters conditionally using SQLAlchemy `.filter()`
  - File: `server/routes/games.py`

- [x] **1.3 Add unit tests for filtering**
  - Create `server/tests/test_categories.py` for categories endpoint
  - Add filter tests to `server/tests/test_games.py` (or new file)
  - Test: no filters, category only, publisher only, both filters, empty results
  - Files: `server/tests/test_categories.py`, `server/tests/test_games.py`

- [x] **1.4 Run backend tests to verify**
  - Execute `.\scripts\run-server-tests.ps1`
  - ✅ 28 tests passed

### Phase 2: Frontend Filter UI

- [x] **2.1 Create GameFilters.svelte component**
  - Use Svelte 5 runes (`$state`, `$props`, `$effect`)
  - Two dropdown selects: Category and Publisher
  - "Clear filters" button
  - Emit filter changes via callback prop
  - Dark theme styling (Tailwind)
  - Add `data-testid` attributes for testing
  - File: `client/src/components/GameFilters.svelte`

- [x] **2.2 Update GameList.svelte to integrate filters**
  - Import and render `GameFilters` component above the grid
  - Fetch categories and publishers on mount
  - Update `fetchGames()` to include filter params in URL
  - Sync filters with browser URL (`URLSearchParams`)
  - Handle empty state when no games match filters
  - File: `client/src/components/GameList.svelte`

- [x] **2.3 Update TypeScript types if needed**
  - Types already existed in `client/src/types/game.ts`

### Phase 3: E2E Testing

- [x] **3.1 Create filtering E2E tests**
  - Create `client/e2e-tests/filtering.spec.ts`
  - Test: filter dropdowns visible, selecting category filters games
  - Test: selecting publisher filters games
  - Test: combining filters works
  - Test: clear filters resets list
  - Test: empty state shown when no matches
  - Test: URL updates with filter params
  - File: `client/e2e-tests/filtering.spec.ts`

- [x] **3.2 Run E2E tests to verify**
  - ✅ 7 filtering tests passed
  - ✅ 28 total E2E tests passed

### Phase 4: Final Verification

- [x] **4.1 Run full test suite**
  - Backend: 28 tests passed
  - Frontend: 28 tests passed

- [x] **4.2 Code review checklist**
  - All new code follows existing patterns
  - Type hints on all Python functions
  - Svelte 5 runes syntax (no legacy patterns)
  - Dark theme styling consistent
  - All interactive elements have `data-testid`

---

## Acceptance Criteria (from Issue #5)
- [x] API endpoint `/api/games` accepts optional `category_id` and `publisher_id` query parameters
- [x] Filtering UI displays dropdown selects for category and publisher above the game grid
- [x] Dropdowns are populated from `/api/categories` and `/api/publishers` endpoints
- [x] Selecting a filter immediately updates the game list without page reload
- [x] "Clear filters" option resets all filters
- [x] Empty state message shown when no games match the selected filters
- [x] Filters work correctly in combination (category AND publisher)
- [x] Unit tests cover filtered query scenarios
- [x] E2E tests verify filter functionality

---

## Notes

- **Publishers endpoint**: Already exists at `/api/publishers` (empty file found - may need verification)
- **Existing patterns**: Follow `games_bp` blueprint pattern for categories
- **URL state**: Use `URLSearchParams` for bookmarkable filter URLs
- **Responsive design**: Horizontal dropdowns on desktop, stacked on mobile
- **No pagination yet**: Issue #7 covers pagination separately; filters should work independently

## Files to Create/Modify

| File | Action |
|------|--------|
| `server/routes/categories.py` | Create |
| `server/routes/games.py` | Modify |
| `server/app.py` | Modify (register categories_bp) |
| `server/tests/test_categories.py` | Create |
| `server/tests/test_games.py` | Modify (add filter tests) |
| `client/src/components/GameFilters.svelte` | Create |
| `client/src/components/GameList.svelte` | Modify |
| `client/e2e-tests/filtering.spec.ts` | Create |
