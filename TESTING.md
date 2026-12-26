
# Testing Documentation

## Functional Test Cases

| ID | Test | Expected Result |
|---|---|---|
| TC01 | Add valid URL | Accepted |
| TC02 | Add duplicate | Rejected |
| TC03 | Add invalid domain | Rejected |
| TC04 | Select Reel | Counter updates |
| TC05 | Select over 50 | Blocked |
| TC06 | Prepare batch | Batch created |
| TC07 | Refresh browser | Data persists |
| TC08 | Import TXT | URLs processed |
| TC09 | Search collection | Matching links displayed |
| TC10 | Remove selected | Links removed |

## Security Tests

- Test javascript: URLs.
- Test untrusted domains.
- Test HTML-like input.
- Modify LocalStorage manually.
- Load malformed JSON.
- Attempt to exceed batch capacity.
- Test oversized file uploads.

## Test Status

Initial functional tests: Passed according to development checkpoint.

Security regression tests: Pending.

Automated browser tests: Implemented; execution pending verification.
