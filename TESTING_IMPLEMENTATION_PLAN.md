# Pitbox Testing Implementation Plan

## Quick Start Guide

This document provides step-by-step instructions to implement the testing strategy defined in `TESTING_STRATEGY.md`.

---

## Phase 1: Foundation Setup (Week 1-2)

### Step 1: Install Testing Dependencies

```bash
# Install Vitest and Testing Library
npm install -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event happy-dom

# Install Playwright for E2E
npm install -D @playwright/test

# Install mocking utilities
npm install -D msw vitest-mock-extended

# Install additional utilities
npm install -D dotenv @types/jest
```

### Step 2: Update package.json Scripts

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:ci": "vitest run --coverage",
    "test:watch": "vitest --watch",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:install": "playwright install --with-deps"
  }
}
```

### Step 3: Create Vitest Configuration

**File:** `vitest.config.ts`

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
    exclude: ['node_modules', 'dist', '.next', 'e2e'],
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
        '.next/',
        'dist/',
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

### Step 4: Create Playwright Configuration

**File:** `playwright.config.ts`

```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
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
    timeout: 120000,
  },
})
```

### Step 5: Create Test Setup File

**File:** `src/tests/setup.ts`

```typescript
import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeAll, vi } from 'vitest'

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
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
    }
  },
  usePathname() {
    return '/'
  },
  useSearchParams() {
    return new URLSearchParams()
  },
  useParams() {
    return {}
  },
}))

// Mock Supabase client
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
      onAuthStateChange: vi.fn(() => ({
        data: {
          subscription: {
            unsubscribe: vi.fn(),
          },
        },
      })),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    })),
  }),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    })),
  }),
}))

// Mock Framer Motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: 'div',
    button: 'button',
    span: 'span',
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}))

// Suppress console errors in tests (optional)
beforeAll(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
```

### Step 6: Create Test Utilities Directory Structure

```bash
mkdir -p src/tests/{factories,mocks,utils}
```

**File:** `src/tests/factories/event.factory.ts`

```typescript
import { randomUUID } from 'crypto'
import type { Event } from '@/types'

export function createMockEvent(overrides?: Partial<Event>): Event {
  return {
    event_id: randomUUID(),
    name: 'Test Event',
    event_type: 'race_weekend',
    series_name: 'Test Series',
    start_date: '2026-01-15',
    end_date: '2026-01-16',
    track_id: randomUUID(),
    classes: ['X30 Junior', 'X30 Senior'],
    capacity: 30,
    description: 'Test event description',
    created_by_team_id: randomUUID(),
    is_official: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}

export function createMockTrack(overrides?: Partial<Track>): Track {
  return {
    track_id: randomUUID(),
    name: 'Test Track',
    location: 'Dubai, UAE',
    map_link: 'https://maps.google.com/test',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}
```

**File:** `src/tests/factories/driver.factory.ts`

```typescript
import { randomUUID } from 'crypto'
import type { DriverProfile } from '@/types'

export function createMockDriverProfile(overrides?: Partial<DriverProfile>): DriverProfile {
  return {
    driver_id: randomUUID(),
    user_id: randomUUID(),
    name: 'Test Driver',
    class: 'X30 Junior',
    racing_number: 42,
    chassis_id: 'TK-001',
    engine_id: 'IAME-001',
    team_id: randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}
```

**File:** `src/tests/factories/user.factory.ts`

```typescript
import { randomUUID } from 'crypto'
import type { User } from '@/types'

export function createMockUser(overrides?: Partial<User>): User {
  return {
    id: randomUUID(),
    name: 'Test User',
    email: 'test@example.com',
    phone: '+971501234567',
    roles: ['driver'],
    linked_driver_ids: [],
    team_ids: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}

export function createMockTeamOwner(overrides?: Partial<User>): User {
  return createMockUser({
    roles: ['team_owner'],
    team_ids: [randomUUID()],
    ...overrides,
  })
}

export function createMockParent(overrides?: Partial<User>): User {
  return createMockUser({
    roles: ['parent'],
    linked_driver_ids: [randomUUID()],
    ...overrides,
  })
}
```

**File:** `src/tests/factories/registration.factory.ts`

```typescript
import { randomUUID } from 'crypto'
import type { Registration } from '@/types'

export function createMockRegistration(overrides?: Partial<Registration>): Registration {
  return {
    registration_id: randomUUID(),
    event_id: randomUUID(),
    driver_id: randomUUID(),
    parent_id: randomUUID(),
    team_id: randomUUID(),
    status: 'pending',
    class_selected: 'X30 Junior',
    auto_filled: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}
```

**File:** `src/tests/factories/index.ts`

```typescript
export * from './event.factory'
export * from './driver.factory'
export * from './user.factory'
export * from './registration.factory'
```

### Step 7: Create Test Environment File

**File:** `.env.test`

```bash
# Supabase Test Instance
NEXT_PUBLIC_SUPABASE_URL=https://test-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-test-anon-key-here

# Test Configuration
NODE_ENV=test
```

Add to `.gitignore`:
```
.env.test.local
```

### Step 8: Verify Setup

Run these commands to verify setup:

```bash
# Install dependencies
npm install

# Run Vitest in watch mode (should show 0 tests)
npm run test

# Install Playwright browsers
npm run test:e2e:install

# Verify Playwright setup
npx playwright --version
```

---

## Phase 2: Write Priority Tests (Week 1-2)

### Task 1: Validation Schema Tests

**File:** `src/lib/validations/__tests__/event.test.ts`

```typescript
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

  test('should reject event name longer than 100 characters', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      name: 'A'.repeat(101),
    })
    expect(result.success).toBe(false)
  })

  test('should require event_type enum', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      event_type: 'invalid_type',
    })
    expect(result.success).toBe(false)
  })

  test('should validate UUID for track_id', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      track_id: 'not-a-uuid',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('select a track')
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

  test('should reject capacity less than 1', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      capacity: 0,
    })
    expect(result.success).toBe(false)
  })

  test('should reject capacity greater than 100', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      capacity: 101,
    })
    expect(result.success).toBe(false)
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

  test('should allow end_date equal to start_date', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      start_date: '2026-01-15',
      end_date: '2026-01-15',
    })
    expect(result.success).toBe(true)
  })

  test('should allow optional series_name', () => {
    const { series_name, ...dataWithoutSeries } = validEventData
    const result = eventCreationSchema.safeParse(dataWithoutSeries)
    expect(result.success).toBe(true)
  })

  test('should allow optional description', () => {
    const { description, ...dataWithoutDescription } = validEventData
    const result = eventCreationSchema.safeParse(dataWithoutDescription)
    expect(result.success).toBe(true)
  })

  test('should truncate description at 1000 characters', () => {
    const result = eventCreationSchema.safeParse({
      ...validEventData,
      description: 'A'.repeat(1001),
    })
    expect(result.success).toBe(false)
  })
})
```

**File:** `src/lib/validations/__tests__/driver.test.ts`

```typescript
import { describe, test, expect } from 'vitest'
import { driverProfileSchema } from '../driver'

describe('driverProfileSchema', () => {
  const validDriverData = {
    name: 'John Doe',
    class: 'X30 Junior' as const,
    racing_number: 42,
    chassis_id: 'TK-001',
    engine_id: 'IAME-001',
    team_id: '550e8400-e29b-41d4-a716-446655440000',
  }

  test('should validate valid driver profile data', () => {
    const result = driverProfileSchema.safeParse(validDriverData)
    expect(result.success).toBe(true)
  })

  test('should reject name shorter than 2 characters', () => {
    const result = driverProfileSchema.safeParse({
      ...validDriverData,
      name: 'A',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least 2 characters')
    }
  })

  test('should reject name longer than 100 characters', () => {
    const result = driverProfileSchema.safeParse({
      ...validDriverData,
      name: 'A'.repeat(101),
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('too long')
    }
  })

  test('should validate karting class enum', () => {
    const result = driverProfileSchema.safeParse({
      ...validDriverData,
      class: 'Invalid Class',
    })
    expect(result.success).toBe(false)
  })

  test('should require racing_number', () => {
    const { racing_number, ...dataWithoutNumber } = validDriverData
    const result = driverProfileSchema.safeParse(dataWithoutNumber)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('required')
    }
  })

  test('should reject non-integer racing_number', () => {
    const result = driverProfileSchema.safeParse({
      ...validDriverData,
      racing_number: 42.5,
    })
    expect(result.success).toBe(false)
  })

  test('should reject racing_number less than 1', () => {
    const result = driverProfileSchema.safeParse({
      ...validDriverData,
      racing_number: 0,
    })
    expect(result.success).toBe(false)
  })

  test('should reject racing_number greater than 999', () => {
    const result = driverProfileSchema.safeParse({
      ...validDriverData,
      racing_number: 1000,
    })
    expect(result.success).toBe(false)
  })

  test('should allow optional chassis_id', () => {
    const { chassis_id, ...dataWithoutChassis } = validDriverData
    const result = driverProfileSchema.safeParse(dataWithoutChassis)
    expect(result.success).toBe(true)
  })

  test('should allow optional engine_id', () => {
    const { engine_id, ...dataWithoutEngine } = validDriverData
    const result = driverProfileSchema.safeParse(dataWithoutEngine)
    expect(result.success).toBe(true)
  })

  test('should validate team_id as UUID', () => {
    const result = driverProfileSchema.safeParse({
      ...validDriverData,
      team_id: 'not-a-uuid',
    })
    expect(result.success).toBe(false)
  })

  test('should allow optional team_id', () => {
    const { team_id, ...dataWithoutTeam } = validDriverData
    const result = driverProfileSchema.safeParse(dataWithoutTeam)
    expect(result.success).toBe(true)
  })
})
```

**File:** `src/lib/validations/__tests__/registration.test.ts`

```typescript
import { describe, test, expect } from 'vitest'
import { eventRegistrationSchema } from '../registration'

describe('eventRegistrationSchema', () => {
  const validRegistrationData = {
    driver_id: '550e8400-e29b-41d4-a716-446655440000',
    event_id: '550e8400-e29b-41d4-a716-446655440001',
    notes: 'Looking forward to this event!',
  }

  test('should validate valid registration data', () => {
    const result = eventRegistrationSchema.safeParse(validRegistrationData)
    expect(result.success).toBe(true)
  })

  test('should require driver_id', () => {
    const { driver_id, ...dataWithoutDriver } = validRegistrationData
    const result = eventRegistrationSchema.safeParse(dataWithoutDriver)
    expect(result.success).toBe(false)
  })

  test('should validate driver_id as UUID', () => {
    const result = eventRegistrationSchema.safeParse({
      ...validRegistrationData,
      driver_id: 'not-a-uuid',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('select a driver')
    }
  })

  test('should require event_id', () => {
    const { event_id, ...dataWithoutEvent } = validRegistrationData
    const result = eventRegistrationSchema.safeParse(dataWithoutEvent)
    expect(result.success).toBe(false)
  })

  test('should validate event_id as UUID', () => {
    const result = eventRegistrationSchema.safeParse({
      ...validRegistrationData,
      event_id: 'not-a-uuid',
    })
    expect(result.success).toBe(false)
  })

  test('should allow optional notes', () => {
    const { notes, ...dataWithoutNotes } = validRegistrationData
    const result = eventRegistrationSchema.safeParse(dataWithoutNotes)
    expect(result.success).toBe(true)
  })

  test('should truncate notes at 500 characters', () => {
    const result = eventRegistrationSchema.safeParse({
      ...validRegistrationData,
      notes: 'A'.repeat(501),
    })
    expect(result.success).toBe(false)
  })
})
```

### Task 2: Run Tests

```bash
# Run all tests
npm run test

# Run with coverage
npm run test:ci

# Run in watch mode
npm run test:watch

# Run with UI
npm run test:ui
```

Expected output:
```
✓ src/lib/validations/__tests__/event.test.ts (13 tests)
✓ src/lib/validations/__tests__/driver.test.ts (12 tests)
✓ src/lib/validations/__tests__/registration.test.ts (6 tests)

Test Files  3 passed (3)
     Tests  31 passed (31)
  Duration  234ms
```

---

## Phase 3: CI/CD Integration (Week 2)

### Create GitHub Actions Workflow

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

      - name: Run lint
        run: npm run lint

      - name: Type check
        run: npx tsc --noEmit

      - name: Run unit & integration tests
        run: npm run test:ci
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.TEST_SUPABASE_ANON_KEY }}

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: ./coverage/lcov.info
          flags: unittests
          fail_ci_if_error: false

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
```

### Configure GitHub Secrets

Add these secrets in GitHub repository settings (Settings > Secrets and variables > Actions):

```
TEST_SUPABASE_URL=https://test-project.supabase.co
TEST_SUPABASE_ANON_KEY=your-test-anon-key
```

---

## Phase 4: Next Steps (Week 3+)

### Remaining Test Files to Create

1. **Hook Tests**
   - `src/hooks/__tests__/useAuth.test.ts`

2. **API Route Tests**
   - `src/app/api/events/[id]/__tests__/route.test.ts`
   - `src/app/api/registrations/[id]/status/__tests__/route.test.ts`

3. **Component Tests**
   - `src/components/ui/__tests__/Button.test.tsx`
   - `src/components/ui/__tests__/Input.test.tsx`
   - `src/components/ui/__tests__/Select.test.tsx`
   - `src/components/ui/__tests__/ConfirmDialog.test.tsx`
   - `src/components/ui/__tests__/Toast.test.tsx`

4. **E2E Tests**
   - `e2e/auth-flow.spec.ts`
   - `e2e/registration-flow.spec.ts`
   - `e2e/team-owner-flow.spec.ts`
   - `e2e/event-pack-generation.spec.ts`

---

## Quick Reference Commands

```bash
# Development
npm run test              # Run tests in watch mode
npm run test:ui           # Run tests with UI
npm run test:coverage     # Run with coverage report

# CI/CD
npm run test:ci           # Run all tests once with coverage
npm run lint              # Run linting
npx tsc --noEmit         # Type check

# E2E
npm run test:e2e          # Run E2E tests
npm run test:e2e:ui       # Run E2E with UI
npm run test:e2e:debug    # Debug E2E tests

# Utilities
npm run test -- event.test.ts    # Run specific test file
npm run test -- --bail           # Stop on first failure
```

---

## Troubleshooting

### Issue: Module resolution errors

**Solution:** Ensure `tsconfig.json` includes test files:

```json
{
  "include": ["src", "**/*.test.ts", "**/*.test.tsx"]
}
```

### Issue: Supabase mocks not working

**Solution:** Check that `src/tests/setup.ts` is loaded in `vitest.config.ts`

### Issue: Next.js router errors in tests

**Solution:** Verify Next.js mocks in `src/tests/setup.ts`

### Issue: E2E tests timing out

**Solution:** Increase timeout in `playwright.config.ts`:

```typescript
use: {
  actionTimeout: 10000,
  navigationTimeout: 30000,
}
```

---

## Success Metrics

After completing Phase 1, you should see:

- ✅ 31 tests passing (validation schemas)
- ✅ ~15% code coverage
- ✅ Test suite runs in < 1 second
- ✅ CI/CD pipeline configured and passing

**Next:** Continue with Phase 2 to add hook tests, API tests, and reach 40%+ coverage.

---

**Document Version:** 1.0
**Last Updated:** 2025-10-27
**Status:** Ready for Implementation
