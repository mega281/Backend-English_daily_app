# Testing introduction — English Daily v1.0

## What testing means

Testing checks that software behaves as intended and helps detect regressions before users encounter them. A test sets up an input and expected behavior, runs the relevant code, and reports whether the expectation passed.

Testing is usually arranged in layers:

| Layer | What it checks | Example in this project |
| --- | --- | --- |
| Unit | One function or service in isolation | Listening score calculation and invalid-answer validation |
| Integration | Multiple components working together | An API route, middleware, service, and database working together |
| API/contract | HTTP status, access rules, and response shape | Attempt history returns 401 without a valid access token |
| UI/component | A screen or component responding to user actions | Loading, error, and saved-attempt states |
| End-to-end (E2E) | A complete user flow on a device | Sign in, complete practice, restart the app, and see progress |
| Regression | Previously fixed behavior stays fixed | Invalid Listening answers never become accepted later |

This initial test suite covers unit/service behavior, the practice API client, and HTTP authentication checks. It does not yet run database-backed integration tests, call Gemini or Google, or automate a device UI flow.

## Test cases added

### Backend

Run from `english-daily-backend` with `npm test`.

`test/listening.service.test.js`:

1. **Grades answers on the server and stores the calculated score** — checks correct/incorrect grading, score, accuracy, and the result returned by the service.
2. **Rejects missing answers before saving an attempt** — checks that an incomplete submission returns a validation error and does not create an attempt.
3. **Rejects answers that are not lesson options** — prevents a client from submitting a made-up answer and verifies that no attempt is saved.
4. **Rejects duplicate question indexes** — prevents a submission from answering the same question twice.

`test/speaking.service.test.js`:

5. **Saves an explicitly unscored attempt when AI is skipped** — checks the no-AI path and confirms the attempt is marked `aiScored: false`.
6. **Saves an unscored attempt when Gemini is not configured** — checks that practice still saves when a recording is submitted but no Gemini key is set, and that the temporary file is removed.
7. **Removes uploaded audio when the prompt does not exist** — checks temporary audio cleanup on a validation failure.
8. **Removes uploaded audio when database persistence fails** — checks temporary audio cleanup when saving fails.

`test/practice.routes.test.js`:

9. **GET `/listening/attempts` requires authentication** — checks the HTTP 401 response and error contract.
10. **GET `/speaking/attempts` requires authentication** — checks the HTTP 401 response and error contract.

These tests use mocked model methods or an in-process HTTP server. They do not connect to MySQL or modify seeded/user data.

### Frontend

Run from `english-daily-frontend-android` with `npm test -- --runInBand`.

`services/practice-API.test.ts`:

1. **Loads Listening lessons from the response data** — checks the endpoint and response unwrapping.
2. **Sends selected Listening answers to the grading endpoint** — checks the request body and URL-encodes the lesson ID.
3. **Saves a Speaking attempt without requesting AI scoring** — checks the no-audio/no-AI request contract.
4. **Uploads recorded audio as multipart data for optional AI scoring** — checks audio uses the multipart request expected by the backend.
5. **Loads Speaking prompts and the server AI availability flag** — checks both values are passed through to the screen.

The frontend tests mock the shared HTTP client and never call a live backend.

## How to run the checks

Install dependencies first if this is a fresh checkout:

```powershell
cd "D:\học lại fullstack\ENGLISH DAILY APP\english-daily-backend"
npm ci
npm test
```

Then run the frontend tests and existing static checks:

```powershell
cd "D:\học lại fullstack\ENGLISH DAILY APP\english-daily-frontend-android"
npm ci
npm test -- --runInBand
npx tsc --noEmit
npm run lint
```

`--runInBand` runs Jest tests one at a time, which is convenient while learning and makes output easier to read. It can be omitted once the test suite is stable.

## Understanding the result

- **PASS** means the test's expected behavior matched the actual behavior.
- **FAIL** means an assertion failed or the code threw unexpectedly. Read the failing test name and the first useful stack trace before changing code.
- A test that passes locally only verifies the behavior that test exercises. It does not prove that the entire app is bug-free.
- Do not remove or weaken an assertion just to make a test pass. Determine whether the implementation or the expected behavior is wrong.

## Safe test-data rules

- The tests above use fakes/mocks and temporary audio files. They do not need `.env`, a running MySQL server, Redis, or a Gemini key.
- Future database integration tests must use an isolated test database and test credentials. Never point destructive tests at a developer's real database or a cloud production database.
- Mock Google and Gemini in automated tests. Keep live-provider checks manual, deliberate, and separate from CI.
- Do not put database passwords, JWT secrets, access tokens, or Gemini API keys in test files or commit them to GitHub.

## Recommended next testing stages

1. Add model/database integration tests using a dedicated MySQL test database, including migrations and cleanup.
2. Add frontend component tests for loading/error states, answer selection, saving attempts, and progress refresh.
3. Add manual E2E scenarios on Android emulator and a physical device, especially Google sign-in, microphone permission, audio playback, and restored progress.
4. GitHub Actions workflows are now configured in both repositories. They run backend tests or frontend tests/TypeScript/lint on pushes and pull requests targeting `master` or `main`.
5. Add performance and security checks before treating the free cloud deployment as a production service.

## GitHub Actions CI

Each project is a separate Git repository, so each has its own workflow:

- Backend: `.github/workflows/ci.yml` runs `npm ci` and `npm test`.
- Frontend: `.github/workflows/ci.yml` runs `npm ci`, Jest, `npx tsc --noEmit`, and `npm run lint`.

The workflows need no database, Redis, Google, or Gemini secrets. Their tests use mocks or an in-process server. After pushing the workflow files, open the repository's **Actions** tab to see the run and its logs.

To prevent merging code with a failed check, configure branch protection/rulesets for the default branch on GitHub and require the matching check (`Node.js tests` for backend, `Tests, TypeScript, and lint` for frontend). Merely adding a workflow reports failures; requiring the check is a separate GitHub repository setting.

## Test tooling

- Backend: Node.js built-in `node:test` and `node:assert/strict`; no additional backend testing dependency is required.
- Frontend: Jest, `jest-expo`, and React Native Testing Library. The initial tests focus on the practice API service contract.
- Existing frontend static checks: TypeScript and Expo ESLint.
