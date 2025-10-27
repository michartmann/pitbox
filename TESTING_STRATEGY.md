# Pitbox Testing Strategy & Implementation Plan

## Executive Summary

This document outlines a comprehensive testing strategy for the Pitbox karting management platform. The project currently has **zero test coverage** across all layers. This strategy prioritizes high-impact areas and provides a phased implementation approach to establish robust test coverage while maintaining development velocity.

**Project Context:**
- **Stack:** Next.js 15 + React 19 + TypeScript + Supabase
- **Codebase Size:** ~6,127 lines across 46 files
- **Current Test Coverage:** 0%
- **Target Coverage:** 80%+ for critical paths

---

## Table of Contents

1. [Testing Philosophy](#testing-philosophy)
2. [Testing Pyramid Strategy](#testing-pyramid-strategy)
3. [Test Infrastructure Setup](#test-infrastructure-setup)
4. [Testing Layers](#testing-layers)
5. [Priority Matrix](#priority-matrix)
6. [Implementation Roadmap](#implementation-roadmap)
7. [CI/CD Integration](#cicd-integration)
8. [Quality Metrics & KPIs](#quality-metrics--kpis)
9. [Testing Best Practices](#testing-best-practices)
10. [Appendix: Test Examples](#appendix-test-examples)

---

## Testing Philosophy

### Core Principles

1. **Test Behavior, Not Implementation**
   - Focus on user-facing behavior and public APIs
   - Avoid testing internal implementation details
   - Tests should survive refactoring

2. **Write Tests That Provide Confidence**
   - Prioritize tests that catch real bugs
   - Balance speed vs. completeness
   - Test edge cases and error paths

3. **Maintainable Test Code**
   - Tests are first-class code citizens
   - DRY principles apply to test utilities
   - Clear, descriptive test names

4. **Fast Feedback Loops**
   - Unit tests run in < 1 second
   - Integration tests run in < 30 seconds
   - E2E tests run in < 5 minutes

---

## Testing Pyramid Strategy

```
        /\
       /  \
      / E2E \          5-10% of tests
     /------\          (Critical user flows)
    /        \
   / Integration\      20-30% of tests
  /------------\      (API + Database)
 /              \
/   Unit Tests   \    60-75% of tests
------------------    (Logic + Validation)
```

### Test Distribution

| Layer | Percentage | Count (Est.) | Execution Time |
|-------|-----------|--------------|----------------|
| Unit Tests | 65% | ~130 tests | < 1s |
| Integration Tests | 25% | ~50 tests | < 30s |
| E2E Tests | 10% | ~20 tests | < 5min |
| **Total** | **100%** | **~200 tests** | **< 6min** |

---

## Test Infrastructure Setup

### Required Tools & Libraries

#### Unit & Integration Testing
```json
{
  "vitest": "^2.0.0",              // Test framework (Vite-native, fast)
  "@testing-library/react": "^16.0.0",  // React component testing
  "@testing-library/jest-dom": "^6.0.0",  // DOM matchers
  "@testing-library/user-event": "^14.0.0", // User interaction simulation
  "happy-dom": "^15.0.0"           // Lightweight DOM for Vitest
}
```

#### E2E Testing
```json
{
  "@playwright/test": "^1.48.0"    // E2E browser testing
}
```

#### Mocking & Test Utilities
```json
{
  "msw": "^2.0.0",                 // API mocking
  "vitest-mock-extended": "^2.0.0" // Enhanced mocking
}
```

#### Supabase Testing
```json
{
  "@supabase/supabase-js": "^2.76.1",  // Already installed
  "dotenv": "^16.0.0"              // Test environment variables
}
```

### Configuration Files

#### `vitest.config.ts`
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./src/tests/setup.ts'],
    include: ['**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/tests/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData',
        'src/types',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

#### `playwright.config.ts`
```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
```

#### `src/tests/setup.ts`
```typescript
import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Cleanup after each test
afterEach(() => {
  cleanup()
})

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: vi.fn(),
      replace: vi.fn(),
      prefetch: vi.fn(),
    }
  },
  usePathname() {
    return ''
  },
  useSearchParams() {
    return new URLSearchParams()
  },
}))

// Mock Supabase client
vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))
```

---

## Testing Layers

### 1. Unit Tests (65% of tests)

**Goal:** Test individual functions, utilities, and validation logic in isolation.

#### 1.1 Validation Schemas (`src/lib/validations/`)

**Files to Test:**
- `event.ts` - Event creation validation
- `driver.ts` - Driver profile validation
- `registration.ts` - Registration validation

**Test Coverage:**
```typescript
// eventCreationSchema tests
✓ Valid event creation data
✓ Rejects name < 3 characters
✓ Rejects name > 100 characters
✓ Requires event_type enum
✓ Validates UUID for track_id
✓ Requires at least 1 class
✓ Rejects capacity < 1 or > 100
✓ Validates end_date >= start_date
✓ Allows optional fields (series_name, description)
✓ Truncates description at 1000 chars

// driverProfileSchema tests
✓ Valid driver profile data
✓ Rejects name < 2 characters
✓ Validates karting class enum
✓ Requires racing_number (1-999)
✓ Rejects non-integer racing numbers
✓ Allows optional fields (chassis_id, engine_id, team_id)
✓ Validates team_id as UUID

// eventRegistrationSchema tests
✓ Valid registration data
✓ Requires driver_id as UUID
✓ Requires event_id as UUID
✓ Truncates notes at 500 chars
```

**Priority:** **HIGH** - Critical business logic

**Estimated Tests:** 25 tests

---

#### 1.2 Utility Functions

**Files to Test:**
- `src/lib/pdf-generator.ts` - PDF generation utilities

**Test Coverage:**
```typescript
// generateEventPackPDF tests
✓ Generates valid PDF blob
✓ Includes event information in PDF
✓ Includes driver information in PDF
✓ Generates QR code with registration ID
✓ Handles optional fields (arrivalTime, notes)
✓ Formats dates correctly
✓ Applies Nordic color scheme
✓ Includes track map link when provided
✓ Shows correct status badge colors

// formatDate tests
✓ Formats ISO string to readable date
✓ Handles invalid dates gracefully

// downloadPDF tests
✓ Creates download link with correct filename
✓ Triggers browser download
✓ Cleans up URL object after download
```

**Priority:** **MEDIUM** - Complex logic, but less critical

**Estimated Tests:** 15 tests

---

#### 1.3 Custom Hooks

**Files to Test:**
- `src/hooks/useAuth.ts` - Authentication state management

**Test Coverage:**
```typescript
// useAuth hook tests
✓ Returns loading state initially
✓ Fetches user session on mount
✓ Fetches user profile when authenticated
✓ Updates state on auth change
✓ Clears profile on sign out
✓ Unsubscribes from auth listener on unmount
✓ Handles profile fetch errors gracefully
✓ Returns correct isAuthenticated flag
✓ Returns correct hasProfile flag
```

**Priority:** **HIGH** - Core authentication logic

**Estimated Tests:** 10 tests

---

#### 1.4 UI Components

**Files to Test:**
- `src/components/ui/Button.tsx`
- `src/components/ui/Input.tsx`
- `src/components/ui/Select.tsx`
- `src/components/ui/ConfirmDialog.tsx`
- `src/components/ui/Toast.tsx`

**Test Coverage (per component):**
```typescript
// Button tests
✓ Renders with text
✓ Handles click events
✓ Shows loading spinner when loading
✓ Applies primary/secondary variants
✓ Disables when disabled prop is true
✓ Applies correct size classes

// Input tests
✓ Renders with value
✓ Handles onChange events
✓ Shows error state when error prop provided
✓ Displays error message
✓ Applies correct type (text/email/password)
✓ Forwards ref correctly

// ConfirmDialog tests
✓ Shows dialog when open
✓ Hides dialog when closed
✓ Calls onConfirm when confirmed
✓ Calls onCancel when cancelled
✓ Displays correct title and message
✓ Disables confirm button when loading
```

**Priority:** **MEDIUM** - User-facing, but simple

**Estimated Tests:** 40 tests (8 per component × 5 components)

---

### 2. Integration Tests (25% of tests)

**Goal:** Test API routes, database interactions, and component integration.

#### 2.1 API Routes

**Files to Test:**
- `src/app/api/events/[id]/route.ts` (PUT, DELETE)
- `src/app/api/registrations/[id]/status/route.ts` (PATCH)

**Test Coverage:**
```typescript
// PUT /api/events/[id]
✓ Updates event when authenticated as team owner
✓ Returns 401 when not authenticated
✓ Returns 403 when not team owner
✓ Returns 404 when event not found
✓ Returns 403 when user doesn't own event
✓ Validates request body
✓ Updates all event fields correctly
✓ Sets is_official based on event_type

// DELETE /api/events/[id]
✓ Deletes event when authenticated as team owner
✓ Returns 401 when not authenticated
✓ Returns 403 when not team owner
✓ Returns 404 when event not found
✓ Returns 400 when confirmed registrations exist
✓ Successfully deletes event with cascade
✓ Returns success message

// PATCH /api/registrations/[id]/status
✓ Updates registration status when team owner
✓ Returns 401 when not authenticated
✓ Returns 403 when not team owner
✓ Validates status values
✓ Returns 404 when registration not found
```

**Priority:** **CRITICAL** - Core business logic with auth

**Estimated Tests:** 20 tests

**Testing Approach:**
- Use Supabase test instance or local database
- Mock authentication context
- Use MSW for Supabase API mocking (alternative)

---

#### 2.2 Form Components with Validation

**Files to Test:**
- `src/components/EventRegistrationForm.tsx`
- `src/components/DriverProfileForm.tsx`
- `src/components/EventCreationForm.tsx`

**Test Coverage (per form):**
```typescript
// EventRegistrationForm integration tests
✓ Renders all form fields
✓ Validates required fields on submit
✓ Shows validation errors
✓ Submits valid data
✓ Disables submit during submission
✓ Pre-fills driver data when provided
✓ Handles submission errors
✓ Resets form after successful submission
```

**Priority:** **HIGH** - User-critical workflows

**Estimated Tests:** 24 tests (8 per form × 3 forms)

---

#### 2.3 Page-Level Integration

**Files to Test:**
- `src/app/calendar/page.tsx` - Event filtering
- `src/app/events/[id]/page.tsx` - Event details
- `src/app/dashboard/team/roster/[eventId]/page.tsx` - Roster management

**Test Coverage:**
```typescript
// Calendar page tests
✓ Displays all events by default
✓ Filters by race weekends
✓ Filters by practice days
✓ Handles empty state
✓ Navigates to event details on click

// Event details page tests
✓ Loads and displays event data
✓ Shows registration button for authenticated users
✓ Hides registration when event full
✓ Displays track information
✓ Shows event classes

// Roster page tests
✓ Displays registrations for event
✓ Updates status in real-time
✓ Only accessible to team owners
✓ Handles empty roster state
```

**Priority:** **MEDIUM** - User flows

**Estimated Tests:** 15 tests

---

### 3. End-to-End Tests (10% of tests)

**Goal:** Test complete user workflows through the browser.

#### 3.1 Critical User Flows

**Test Scenarios:**

##### Flow 1: Driver Registration Journey
```typescript
test('Complete driver registration for event', async ({ page }) => {
  // 1. Login as driver
  await page.goto('/auth/login')
  await page.fill('[name="email"]', 'driver@test.com')
  await page.click('button:has-text("Send Login Link")')
  // ... handle OTP

  // 2. Select driver role
  await page.click('[data-role="driver"]')

  // 3. Create driver profile
  await page.fill('[name="name"]', 'Test Driver')
  await page.fill('[name="racing_number"]', '42')
  await page.selectOption('[name="class"]', 'X30 Junior')
  await page.click('button:has-text("Save Profile")')

  // 4. Browse calendar
  await page.goto('/calendar')
  await page.click('.event-card:first-child')

  // 5. Register for event
  await page.click('button:has-text("Register")')
  await page.fill('[name="notes"]', 'Test registration')
  await page.click('button:has-text("Submit Registration")')

  // 6. Verify confirmation
  await expect(page.locator('.confirmation-message')).toBeVisible()
})
```

**Priority:** **CRITICAL**

---

##### Flow 2: Team Owner Event Management
```typescript
test('Team owner creates and manages event', async ({ page }) => {
  // 1. Login as team owner
  // 2. Navigate to create event
  // 3. Fill event form
  // 4. Submit and verify event created
  // 5. View roster
  // 6. Update registration status
  // 7. Edit event details
  // 8. Delete event
})
```

**Priority:** **CRITICAL**

---

##### Flow 3: Event Pack Generation
```typescript
test('Driver downloads event pack PDF', async ({ page }) => {
  // 1. Login as driver
  // 2. Navigate to registrations
  // 3. Click download event pack
  // 4. Verify PDF download
})
```

**Priority:** **HIGH**

---

##### Flow 4: Multi-Device Responsive Flow
```typescript
test('Mobile registration flow', async ({ page }) => {
  // Test same registration flow on mobile viewport
})
```

**Priority:** **MEDIUM**

---

**Total E2E Tests:** 20 tests covering:
- 8 critical flows
- 6 happy path scenarios
- 4 error handling scenarios
- 2 mobile-specific flows

---

## Priority Matrix

### Testing Priority by Risk & Impact

| Component | Business Impact | Complexity | Failure Risk | Priority | Tests |
|-----------|----------------|------------|--------------|----------|-------|
| **API Routes** | CRITICAL | HIGH | HIGH | 🔴 P0 | 20 |
| **Validation Schemas** | CRITICAL | MEDIUM | HIGH | 🔴 P0 | 25 |
| **useAuth Hook** | CRITICAL | MEDIUM | MEDIUM | 🔴 P0 | 10 |
| **E2E Critical Flows** | CRITICAL | HIGH | HIGH | 🔴 P0 | 8 |
| **Form Components** | HIGH | HIGH | MEDIUM | 🟡 P1 | 24 |
| **PDF Generator** | HIGH | HIGH | LOW | 🟡 P1 | 15 |
| **Page Integration** | MEDIUM | MEDIUM | MEDIUM | 🟡 P1 | 15 |
| **UI Components** | MEDIUM | LOW | LOW | 🟢 P2 | 40 |
| **E2E Edge Cases** | LOW | MEDIUM | LOW | 🟢 P2 | 12 |

**Total Estimated Tests:** ~169 tests

---

## Implementation Roadmap

### Phase 1: Foundation & Critical Path (Week 1-2)
**Goal:** Establish testing infrastructure and cover critical business logic

**Tasks:**
1. Install testing dependencies (Vitest, Testing Library, Playwright)
2. Configure Vitest and Playwright
3. Set up test utilities and mocks
4. Create Supabase test instance/mocking strategy
5. Write validation schema tests (25 tests)
6. Write API route tests (20 tests)
7. Write useAuth hook tests (10 tests)
8. Set up CI/CD pipeline

**Deliverables:**
- ✅ Test infrastructure configured
- ✅ 55 unit/integration tests
- ✅ CI/CD running on every PR
- ✅ ~40% code coverage

**Success Criteria:**
- All P0 unit/integration tests passing
- CI/CD pipeline green
- Team can run tests locally

---

### Phase 2: User-Facing Features (Week 3-4)
**Goal:** Test forms, pages, and critical user flows

**Tasks:**
1. Write form component tests (24 tests)
2. Write PDF generator tests (15 tests)
3. Write page integration tests (15 tests)
4. Write 8 critical E2E flows
5. Document testing best practices

**Deliverables:**
- ✅ 62 additional tests
- ✅ 8 E2E critical flows
- ✅ ~65% code coverage
- ✅ Testing documentation

**Success Criteria:**
- All P1 tests passing
- E2E tests running in CI/CD
- Coverage > 60%

---

### Phase 3: UI & Edge Cases (Week 5-6)
**Goal:** Complete coverage with UI components and edge cases

**Tasks:**
1. Write UI component tests (40 tests)
2. Write E2E edge case tests (12 tests)
3. Improve test performance
4. Add visual regression testing (optional)
5. Conduct test code review

**Deliverables:**
- ✅ 52 additional tests
- ✅ ~80%+ code coverage
- ✅ Full test suite < 6 minutes
- ✅ Test maintenance guidelines

**Success Criteria:**
- All P2 tests passing
- Coverage > 80%
- Fast feedback loop established

---

### Phase 4: Maintenance & Optimization (Ongoing)
**Goal:** Keep tests valuable and maintainable

**Tasks:**
1. Monitor test flakiness
2. Optimize slow tests
3. Update tests with new features
4. Refactor test utilities
5. Team training on testing practices

**Deliverables:**
- ✅ Test health dashboard
- ✅ Monthly test metrics review
- ✅ Continuous improvement process

---

## CI/CD Integration

### GitHub Actions Workflow

**File:** `.github/workflows/test.yml`

```yaml
name: Test Suite

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]

jobs:
  unit-integration:
    name: Unit & Integration Tests
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run unit & integration tests
        run: npm run test:ci
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.TEST_SUPABASE_ANON_KEY }}

      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          files: ./coverage/lcov.info
          flags: unittests

  e2e:
    name: E2E Tests
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Build application
        run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.TEST_SUPABASE_ANON_KEY }}

      - name: Run E2E tests
        run: npm run test:e2e
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.TEST_SUPABASE_ANON_KEY }}

      - name: Upload Playwright report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30

  lint:
    name: Linting & Type Check
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Type check
        run: npx tsc --noEmit
```

### NPM Scripts

**Update `package.json`:**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:ci": "vitest run --coverage",
    "test:watch": "vitest --watch",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:debug": "playwright test --debug"
  }
}
```

### Required Secrets

Configure in GitHub repository settings:

```
TEST_SUPABASE_URL=https://test-project.supabase.co
TEST_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Branch Protection Rules

Require these checks to pass before merging:

- ✅ Unit & Integration Tests
- ✅ E2E Tests
- ✅ Linting & Type Check
- ✅ Code Coverage > 80%

---

## Quality Metrics & KPIs

### Test Health Dashboard

**Track these metrics weekly:**

| Metric | Target | Current | Status |
|--------|--------|---------|--------|
| **Code Coverage** | 80%+ | 0% → 80% | 🔄 In Progress |
| **Test Count** | 169 | 0 → 169 | 🔄 In Progress |
| **Test Execution Time** | < 6min | TBD | 🔄 In Progress |
| **Flaky Tests** | 0 | 0 | ✅ Good |
| **Test Failure Rate** | < 2% | TBD | 🔄 Monitoring |
| **Mean Time to Fix** | < 1 hour | TBD | 🔄 Monitoring |

### Coverage Thresholds

**Minimum coverage by category:**

```typescript
// vitest.config.ts thresholds
{
  lines: 80,
  functions: 80,
  branches: 75,
  statements: 80
}
```

**Critical files must have 100% coverage:**
- `src/lib/validations/*.ts`
- `src/app/api/**/*.ts`
- `src/hooks/useAuth.ts`

### Testing ROI Metrics

**Benefits to track:**

1. **Bug Prevention**
   - Bugs caught pre-production: Target 80%+
   - Production incidents: Target 50% reduction

2. **Developer Velocity**
   - Time to deploy: Target 30% faster
   - Code review time: Target 40% faster
   - Debugging time: Target 50% reduction

3. **Confidence**
   - Deployment confidence: 9/10
   - Refactoring safety: 9/10

---

## Testing Best Practices

### Test Naming Convention

```typescript
// Pattern: describe('Component/Function', () => { test('should behavior when condition', ...) })

describe('eventCreationSchema', () => {
  test('should validate valid event creation data', () => {
    // ...
  })

  test('should reject event name shorter than 3 characters', () => {
    // ...
  })

  test('should require end_date to be after start_date', () => {
    // ...
  })
})
```

### AAA Pattern (Arrange-Act-Assert)

```typescript
test('should update event when authenticated as team owner', async () => {
  // Arrange
  const mockEvent = createMockEvent()
  const mockUser = createMockTeamOwner()
  mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

  // Act
  const response = await PUT(mockRequest, { params: { id: mockEvent.id } })

  // Assert
  expect(response.status).toBe(200)
  expect(mockSupabase.from).toHaveBeenCalledWith('events')
})
```

### Test Data Factories

```typescript
// src/tests/factories/event.factory.ts
export function createMockEvent(overrides?: Partial<Event>): Event {
  return {
    event_id: randomUUID(),
    name: 'Test Event',
    event_type: 'race_weekend',
    start_date: '2026-01-15',
    end_date: '2026-01-16',
    track_id: randomUUID(),
    classes: ['X30 Junior'],
    capacity: 30,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}
```

### Mock Supabase Client

```typescript
// src/tests/mocks/supabase.mock.ts
export const createMockSupabaseClient = () => ({
  auth: {
    getUser: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChange: vi.fn(() => ({
      data: { subscription: { unsubscribe: vi.fn() } }
    })),
  },
  from: vi.fn(() => ({
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn(),
  })),
})
```

### Testing Async Components

```typescript
test('should load and display event data', async () => {
  const mockEvent = createMockEvent()
  mockSupabase.from().select().eq().single.mockResolvedValue({
    data: mockEvent,
    error: null,
  })

  render(await EventDetailsPage({ params: { id: mockEvent.event_id } }))

  await waitFor(() => {
    expect(screen.getByText(mockEvent.name)).toBeInTheDocument()
  })
})
```

### Accessibility Testing

```typescript
import { axe, toHaveNoViolations } from 'jest-axe'
expect.extend(toHaveNoViolations)

test('Button should have no accessibility violations', async () => {
  const { container } = render(<Button>Click Me</Button>)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})
```

---

## Appendix: Test Examples

### Example 1: Validation Schema Test

```typescript
// src/lib/validations/__tests__/event.test.ts
import { describe, test, expect } from 'vitest'
import { eventCreationSchema } from '../event'

describe('eventCreationSchema', () => {
  const validEventData = {
    name: 'UAE Karting Championship - Round 1',
    event_type: 'race_weekend' as const,
    series_name: 'UAE Karting Championship',
    start_date: '2026-01-15',
    end_date: '2026-01-16',
    track_id: '550e8400-e29b-41d4-a716-446655440000',
    classes: ['X30 Junior', 'X30 Senior'],
    capacity: 30,
    description: 'Opening round of the 2026 season',
  }

  test('should validate valid event creation data', () => {
    const result = eventCreationSchema.safeParse(validEventData)
    expect(result.success).toBe(true)
  })

  test('should reject event name shorter than 3 characters', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      name: 'AB',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least 3 characters')
    }
  })

  test('should require end_date to be after start_date', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      start_date: '2026-01-16',
      end_date: '2026-01-15',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('after start date')
    }
  })

  test('should require at least one class', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      classes: [],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least one class')
    }
  })

  test('should reject capacity outside valid range', () => {
    const resultTooLow = eventCreationSchema.safeParse({
      ...validEventData,
      capacity: 0,
    })
    expect(resultTooLow.success).toBe(false)

    const resultTooHigh = eventCreationSchema.safeParse({
      ...validEventData,
      capacity: 101,
    })
    expect(resultTooHigh.success).toBe(false)
  })
})
```

### Example 2: API Route Test

```typescript
// src/app/api/events/[id]/__tests__/route.test.ts
import { describe, test, expect, beforeEach, vi } from 'vitest'
import { PUT, DELETE } from '../route'
import { createMockSupabaseClient } from '@/tests/mocks/supabase.mock'
import { createMockEvent, createMockUser } from '@/tests/factories'

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => createMockSupabaseClient(),
}))

describe('PUT /api/events/[id]', () => {
  let mockSupabase: ReturnType<typeof createMockSupabaseClient>
  let mockRequest: Request

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient()
    mockRequest = new Request('http://localhost/api/events/123', {
      method: 'PUT',
      body: JSON.stringify(createMockEvent()),
    })
  })

  test('should update event when authenticated as team owner', async () => {
    const mockUser = createMockUser({ roles: ['team_owner'] })
    const mockEvent = createMockEvent()

    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null
    })
    mockSupabase.from().select().eq().single
      .mockResolvedValueOnce({ data: mockUser, error: null })
      .mockResolvedValueOnce({ data: mockEvent, error: null })
    mockSupabase.from().update().eq().select().single
      .mockResolvedValue({ data: mockEvent, error: null })

    const response = await PUT(mockRequest, { params: Promise.resolve({ id: '123' }) })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.event).toEqual(mockEvent)
  })

  test('should return 401 when not authenticated', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: new Error('Not authenticated')
    })

    const response = await PUT(mockRequest, { params: Promise.resolve({ id: '123' }) })

    expect(response.status).toBe(401)
  })

  test('should return 403 when user is not team owner', async () => {
    const mockUser = createMockUser({ roles: ['driver'] })

    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null
    })
    mockSupabase.from().select().eq().single
      .mockResolvedValue({ data: mockUser, error: null })

    const response = await PUT(mockRequest, { params: Promise.resolve({ id: '123' }) })

    expect(response.status).toBe(403)
  })
})
```

### Example 3: React Component Test

```typescript
// src/components/ui/__tests__/Button.test.tsx
import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../Button'

describe('Button', () => {
  test('should render with text', () => {
    render(<Button>Click Me</Button>)
    expect(screen.getByText('Click Me')).toBeInTheDocument()
  })

  test('should handle click events', async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()

    render(<Button onClick={handleClick}>Click Me</Button>)

    await user.click(screen.getByText('Click Me'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test('should show loading spinner when loading', () => {
    render(<Button loading>Click Me</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('disabled')
    // Could also check for spinner element
  })

  test('should apply variant classes', () => {
    const { rerender } = render(<Button variant="primary">Primary</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-primary')

    rerender(<Button variant="secondary">Secondary</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-secondary')
  })

  test('should be disabled when disabled prop is true', () => {
    render(<Button disabled>Click Me</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })
})
```

### Example 4: E2E Test

```typescript
// e2e/registration-flow.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Driver Registration Flow', () => {
  test('should complete full registration journey', async ({ page }) => {
    // 1. Navigate to login
    await page.goto('/auth/dev-login')
    await page.fill('[name="email"]', 'testdriver@example.com')
    await page.click('button:has-text("Dev Login")')

    // 2. Select driver role
    await expect(page).toHaveURL('/auth/role-selection')
    await page.click('[data-testid="role-driver"]')

    // 3. Create driver profile
    await expect(page).toHaveURL('/dashboard/driver/new')
    await page.fill('[name="name"]', 'Test Driver')
    await page.fill('[name="racing_number"]', '42')
    await page.selectOption('[name="class"]', 'X30 Junior')
    await page.fill('[name="chassis_id"]', 'TK-001')
    await page.click('button:has-text("Create Profile")')

    // 4. Navigate to calendar
    await expect(page).toHaveURL('/dashboard/driver')
    await page.click('a:has-text("Calendar")')

    // 5. Select event
    await expect(page).toHaveURL('/calendar')
    const firstEvent = page.locator('.event-card').first()
    await firstEvent.click()

    // 6. Register for event
    await expect(page.locator('h1')).toContainText('Event Details')
    await page.click('button:has-text("Register for Event")')

    // 7. Fill registration form
    await page.fill('[name="notes"]', 'Looking forward to this race!')
    await page.click('button:has-text("Submit Registration")')

    // 8. Verify confirmation
    await expect(page).toHaveURL(/\/events\/.*\/register\/confirmation/)
    await expect(page.locator('.confirmation-message')).toContainText('successfully registered')
  })

  test('should prevent registration when event is full', async ({ page }) => {
    // ... test event capacity limits
  })

  test('should allow driver to view their registrations', async ({ page }) => {
    // ... test registrations page
  })
})
```

---

## Summary

This testing strategy provides a comprehensive, phased approach to establishing robust test coverage for the Pitbox platform. By following this plan, the team will:

1. **Protect Critical Business Logic** - API routes, validation, authentication
2. **Improve Developer Velocity** - Fast feedback, confident refactoring
3. **Reduce Production Bugs** - Catch issues before deployment
4. **Enable Continuous Delivery** - Automated testing in CI/CD
5. **Build Team Confidence** - Trust the test suite to catch regressions

**Next Steps:**
1. Review and approve this strategy with the team
2. Begin Phase 1 implementation
3. Schedule weekly test health reviews
4. Iterate based on team feedback

**Estimated Timeline:** 6 weeks to 80%+ coverage

**Resources Required:**
- 1 engineer dedicated to Phase 1 (2 weeks)
- Team collaboration for Phases 2-3 (4 weeks)
- Supabase test instance setup

---

**Document Version:** 1.0
**Last Updated:** 2025-10-27
**Owner:** Engineering Team
**Status:** Draft - Pending Approval
