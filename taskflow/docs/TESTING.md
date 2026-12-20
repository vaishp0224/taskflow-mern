# Verification results and manual test checklist

Verification date: 20 December 2026. Environment: Node.js 24.24.0, Vite 6.4.1, MongoDB Community 7.0.14 and headless Chromium. The backend used the real Mongoose model and a disposable local MongoDB database. No external credentials were used.

## Results

| Check | Actual result |
|---|---|
| Automated validation tests | 7 passed |
| Isolated HTTP API workflow test | 1 passed |
| React production build | Passed |
| MongoDB connection and API health | Passed |
| Populate dashboard | 5 sample documents displayed |
| Create via React form | Passed; task persisted |
| Change status via React UI | Passed; updated value verified through API |
| Search by title | Passed |
| Filter by priority | Passed; no-match handling confirmed |
| Edit via React UI | Passed; updated title returned by API |
| Refresh browser | Passed; edited title and completed status persisted |
| Confirm deletion via React | Passed; deleted task no longer returned |
| Direct independent Mongoose count | Passed; 5 sample records remained |
| Desktop and mobile screenshot | Captured and visually inspected |

The screenshots in this directory are authentic screenshots of the running MongoDB-backed application with disposable sample records. No production data was used. No live public deployment or Atlas connection was tested.

## Repeat on your own machine

1. Follow README setup and run the production app.
2. Add a task, edit it, change status, search, filter, refresh and delete.
3. Restart the server and check that retained data is still available.
4. Test whitespace-only title, invalid calendar date, missing record and stopped API; note the actual results.
5. Check mobile table horizontal scrolling and desktop layout.

The automated test suite validates malformed inputs and missing records using isolated fixtures. Server restart persistence, cancel-deletion and stopped-API behavior were not explicitly exercised in the live browser run.
