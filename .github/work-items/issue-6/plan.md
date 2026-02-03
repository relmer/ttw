# Implementation Plan: Accessibility Review - Headers Focus

## Issue Reference
**Issue #6**: Perform an accessibility review and ensure the site follows good practices

## Problem Statement
The site needs WCAG 2.1 Level AA compliance. This phase focuses on header/heading accessibility:
- Proper heading hierarchy (h1 → h2 → h3)
- Skip link for keyboard navigation
- Semantic landmarks with ARIA labels

## Scope (Headers Focus)
- Fix heading hierarchy violations
- Add skip link to bypass navigation
- Add ARIA labels to navigation landmarks
- Add E2E tests for heading structure

---

## Workplan

### Phase 1: Audit & Fixes

- [ ] **1.1 Fix About page heading hierarchy**
  - Change `<h2>` to `<h1>` for main page heading
  - File: `client/src/pages/about.astro`

- [ ] **1.2 Add skip link to Layout**
  - Add "Skip to main content" link at top of page
  - Style to be visible only on focus
  - File: `client/src/layouts/Layout.astro`

- [ ] **1.3 Add ARIA label to navigation**
  - Add `aria-label="Main navigation"` to nav element
  - File: `client/src/components/Header.astro`

- [ ] **1.4 Add id to main content**
  - Ensure main element has id for skip link target
  - File: `client/src/layouts/Layout.astro`

### Phase 2: E2E Tests

- [ ] **2.1 Add heading hierarchy tests**
  - Test each page has exactly one h1
  - Test heading levels don't skip
  - File: `client/e2e-tests/accessibility.spec.ts`

- [ ] **2.2 Add skip link tests**
  - Test skip link is visible on focus
  - Test skip link navigates to main content
  - File: `client/e2e-tests/accessibility.spec.ts`

### Phase 3: Verification

- [ ] **3.1 Run E2E tests**
- [ ] **3.2 Create PR**

---

## Acceptance Criteria (Headers Subset of Issue #6)
- [x] Semantic HTML elements used appropriately (headings hierarchy, landmarks)
- [ ] Skip link added to bypass navigation
- [ ] All pages have proper h1 → h2 hierarchy

---

## Files to Modify

| File | Change |
|------|--------|
| `client/src/pages/about.astro` | Change h2 to h1 |
| `client/src/layouts/Layout.astro` | Add skip link, add id to main |
| `client/src/components/Header.astro` | Add aria-label to nav |
| `client/e2e-tests/accessibility.spec.ts` | Add heading/skip link tests |
