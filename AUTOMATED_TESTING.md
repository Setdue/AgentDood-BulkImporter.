
# Automated Testing

## Overview

The project includes a custom browser-based testing system.

## Files

- tests.html: Testing interface.
- tests.js: Automated test execution engine.

## Test Coverage

1. Application initialization.
2. Valid Instagram Reel URLs.
3. Duplicate detection.
4. Untrusted domains.
5. Unsafe URL schemes.
6. Selection counter.
7. 500-Reel collection capacity.
8. Maximum 50-Reel batch selection.
9. Batch preparation.
10. Batch status.
11. Browser persistence.
12. Corrupted storage recovery.

## Execution

1. Open the project in VS Code.
2. Start Live Server.
3. Navigate to tests.html.
4. Click Run Automated Tests.
5. Inspect the test results.

## Data Safety

The test runner backs up the application's
LocalStorage entries before testing.

It restores those entries after the test run.

## Limitations

The testing framework currently performs browser-based
functional and regression tests.

It does not replace comprehensive penetration testing,
cross-browser testing or server-side integration tests.

## Test Status

Execution results must be verified in the browser
before a release is marked as tested.
