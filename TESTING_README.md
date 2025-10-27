# Pitbox Testing Documentation

## Overview

This directory contains comprehensive testing documentation for the Pitbox karting management platform.

## Documents

### 1. [Testing Strategy](./TESTING_STRATEGY.md)
**Purpose:** High-level testing philosophy, architecture, and strategic approach

**Contains:**
- Testing philosophy and principles
- Testing pyramid strategy (Unit/Integration/E2E distribution)
- Test infrastructure recommendations
- Priority matrix by risk and impact
- Implementation roadmap (6-week plan)
- CI/CD integration strategy
- Quality metrics and KPIs
- Best practices and examples

**Who should read this:**
- Engineering leadership
- Team leads
- All developers (for best practices)
- QA engineers

---

### 2. [Testing Implementation Plan](./TESTING_IMPLEMENTATION_PLAN.md)
**Purpose:** Step-by-step implementation guide with code examples

**Contains:**
- Dependency installation commands
- Configuration file templates (vitest.config.ts, playwright.config.ts)
- Test setup files and mocks
- Test factory patterns
- Complete test file examples
- CI/CD workflow configuration
- Troubleshooting guide

**Who should read this:**
- Developers implementing tests
- DevOps engineers
- Anyone setting up the test infrastructure

---

## Quick Start

### For Developers Starting Testing

1. **Read the strategy first:** [TESTING_STRATEGY.md](./TESTING_STRATEGY.md)
   - Understand the "why" behind our testing approach
   - Learn about test types and priorities
   - Review best practices

2. **Follow the implementation plan:** [TESTING_IMPLEMENTATION_PLAN.md](./TESTING_IMPLEMENTATION_PLAN.md)
   - Install dependencies
   - Set up configuration
   - Write your first tests

### For Project Managers

1. **Review the roadmap:** See "Implementation Roadmap" in [TESTING_STRATEGY.md](./TESTING_STRATEGY.md)
   - 6-week phased approach
   - Clear deliverables per phase
   - Success criteria

2. **Track metrics:** See "Quality Metrics & KPIs" in [TESTING_STRATEGY.md](./TESTING_STRATEGY.md)
   - Coverage targets: 80%+
   - Test count target: ~200 tests
   - Execution time: < 6 minutes

---

## Current Status

| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| **Test Coverage** | 0% | 80%+ | 🔴 Not Started |
| **Total Tests** | 0 | ~200 | 🔴 Not Started |
| **Unit Tests** | 0 | ~130 | 🔴 Not Started |
| **Integration Tests** | 0 | ~50 | 🔴 Not Started |
| **E2E Tests** | 0 | ~20 | 🔴 Not Started |
| **CI/CD Integration** | ❌ | ✅ | 🔴 Not Started |

---

## Test Categories & Priorities

### P0 - Critical (Must Have)
- ✅ Validation schemas (25 tests) - Protects business logic
- ✅ API routes (20 tests) - Core backend functionality
- ✅ useAuth hook (10 tests) - Authentication foundation
- ✅ Critical E2E flows (8 tests) - User registration, event management

**Total P0:** 63 tests | **Coverage Impact:** ~40%

---

### P1 - High Priority (Should Have)
- Form components (24 tests) - User-facing workflows
- PDF generator (15 tests) - Event pack generation
- Page integration (15 tests) - User flows

**Total P1:** 54 tests | **Coverage Impact:** ~25%

---

### P2 - Nice to Have (Could Have)
- UI components (40 tests) - Button, Input, Select, etc.
- E2E edge cases (12 tests) - Error handling, mobile

**Total P2:** 52 tests | **Coverage Impact:** ~15%

---

## Phase Timeline

### Phase 1: Foundation (Weeks 1-2)
**Goal:** Test infrastructure + P0 unit/integration tests

**Deliverables:**
- ✅ Vitest & Playwright configured
- ✅ 55 unit/integration tests (P0)
- ✅ CI/CD pipeline running
- ✅ ~40% code coverage

**Estimated Effort:** 1 engineer, 2 weeks

---

### Phase 2: User Flows (Weeks 3-4)
**Goal:** P1 tests + critical E2E flows

**Deliverables:**
- ✅ 62 additional tests (forms, PDF, pages)
- ✅ 8 critical E2E flows
- ✅ ~65% code coverage
- ✅ Testing documentation

**Estimated Effort:** Team collaboration, 2 weeks

---

### Phase 3: Complete Coverage (Weeks 5-6)
**Goal:** P2 tests + edge cases

**Deliverables:**
- ✅ 52 UI component tests
- ✅ 12 E2E edge case tests
- ✅ ~80%+ code coverage
- ✅ Test suite < 6 minutes

**Estimated Effort:** Team collaboration, 2 weeks

---

## Key Commands

```bash
# Install testing dependencies
npm install -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event happy-dom @playwright/test

# Run tests
npm run test              # Watch mode
npm run test:ci           # CI mode with coverage
npm run test:ui           # Interactive UI

# Run E2E tests
npm run test:e2e          # Headless mode
npm run test:e2e:ui       # Interactive UI
npm run test:e2e:debug    # Debug mode

# Coverage
npm run test:ci           # Generates coverage report in ./coverage/
```

---

## Test Infrastructure

### Testing Tools

| Tool | Purpose | Version |
|------|---------|---------|
| **Vitest** | Unit/Integration test runner | ^2.0.0 |
| **Testing Library** | React component testing | ^16.0.0 |
| **Playwright** | E2E browser testing | ^1.48.0 |
| **MSW** | API mocking | ^2.0.0 |
| **Happy DOM** | Lightweight DOM | ^15.0.0 |

### Configuration Files

- `vitest.config.ts` - Vitest configuration
- `playwright.config.ts` - Playwright configuration
- `src/tests/setup.ts` - Test setup and global mocks
- `.github/workflows/test.yml` - CI/CD pipeline

### Test Utilities

- `src/tests/factories/` - Test data factories
- `src/tests/mocks/` - Mock implementations
- `src/tests/utils/` - Test helper functions

---

## Coverage Goals

### Overall Targets

```
Total Coverage: 80%+
├── Lines: 80%
├── Functions: 80%
├── Branches: 75%
└── Statements: 80%
```

### Critical Files (100% Required)

```
src/lib/validations/*.ts
src/app/api/**/*.ts
src/hooks/useAuth.ts
```

---

## CI/CD Integration

### GitHub Actions Workflow

**File:** `.github/workflows/test.yml`

**Jobs:**
1. **unit-integration** - Runs Vitest tests with coverage
2. **e2e** - Runs Playwright tests
3. **lint** - ESLint and TypeScript checks

**Triggers:**
- Pull requests to `main` or `develop`
- Pushes to `main`

**Branch Protection:**
All checks must pass before merging.

---

## Testing Best Practices

### 1. Test Naming
```typescript
describe('Component/Function', () => {
  test('should behavior when condition', () => {})
})
```

### 2. AAA Pattern
```typescript
test('should update event', () => {
  // Arrange - Set up test data
  const event = createMockEvent()

  // Act - Perform action
  const result = updateEvent(event)

  // Assert - Verify result
  expect(result).toBe(expected)
})
```

### 3. Use Test Factories
```typescript
// Good
const event = createMockEvent({ name: 'Custom Event' })

// Avoid
const event = {
  event_id: 'uuid',
  name: 'Custom Event',
  // ... 20 more fields
}
```

### 4. Test Behavior, Not Implementation
```typescript
// Good - Tests behavior
test('should show error when form is invalid', () => {
  render(<Form />)
  fireEvent.click(screen.getByText('Submit'))
  expect(screen.getByText('Name is required')).toBeInTheDocument()
})

// Avoid - Tests implementation
test('should set error state', () => {
  const { result } = renderHook(() => useFormState())
  result.current.setError('Name is required')
  expect(result.current.error).toBe('Name is required')
})
```

---

## Troubleshooting

### Common Issues

**Issue:** Module resolution errors
**Solution:** Update `tsconfig.json` to include test files

**Issue:** Supabase mocks not working
**Solution:** Check `src/tests/setup.ts` is loaded

**Issue:** Next.js router errors
**Solution:** Verify router mocks in `src/tests/setup.ts`

**Issue:** E2E tests timing out
**Solution:** Increase timeout in `playwright.config.ts`

See [TESTING_IMPLEMENTATION_PLAN.md](./TESTING_IMPLEMENTATION_PLAN.md) for detailed troubleshooting.

---

## Resources

### External Documentation

- [Vitest](https://vitest.dev/) - Test framework
- [Testing Library](https://testing-library.com/) - React testing
- [Playwright](https://playwright.dev/) - E2E testing
- [MSW](https://mswjs.io/) - API mocking

### Internal Resources

- [TESTING_STRATEGY.md](./TESTING_STRATEGY.md) - Strategy document
- [TESTING_IMPLEMENTATION_PLAN.md](./TESTING_IMPLEMENTATION_PLAN.md) - Implementation guide

---

## Contributing

### Adding New Tests

1. **Determine test type:**
   - Unit test → `src/**/__tests__/*.test.ts`
   - E2E test → `e2e/*.spec.ts`

2. **Follow naming convention:**
   - File: `component-name.test.tsx`
   - Test: `should behavior when condition`

3. **Use test factories:**
   - Import from `@/tests/factories`
   - Create new factories as needed

4. **Run tests locally:**
   ```bash
   npm run test -- your-test-file.test.ts
   ```

5. **Ensure coverage:**
   ```bash
   npm run test:ci
   ```

### Maintaining Tests

- **Fix flaky tests immediately** - Don't let them accumulate
- **Keep tests fast** - Unit tests < 1s, E2E < 5min
- **Update tests with code** - Tests are first-class code
- **Review test coverage** - Monitor in CI/CD

---

## Contact & Support

**Questions about testing strategy?**
- Review [TESTING_STRATEGY.md](./TESTING_STRATEGY.md)
- Contact: Engineering Lead

**Questions about implementation?**
- Review [TESTING_IMPLEMENTATION_PLAN.md](./TESTING_IMPLEMENTATION_PLAN.md)
- Contact: Development Team

**CI/CD issues?**
- Check `.github/workflows/test.yml`
- Contact: DevOps Team

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-10-27 | Engineering Team | Initial testing documentation |

---

## Next Steps

1. ✅ **Review documents** - Read strategy and implementation plan
2. ⏳ **Approve strategy** - Get team alignment on approach
3. ⏳ **Start Phase 1** - Install dependencies, configure infrastructure
4. ⏳ **Write P0 tests** - Validation schemas, API routes, useAuth
5. ⏳ **Set up CI/CD** - Configure GitHub Actions
6. ⏳ **Monitor progress** - Track coverage and metrics weekly

---

**Status:** Documentation Complete - Ready for Implementation
**Last Updated:** 2025-10-27
