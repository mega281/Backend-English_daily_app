# English Daily Backend Rules

## Stack and architecture

- Node.js, JavaScript, Express, MySQL through `mysql2`, Redis through `redis`.
- Keep MVC/service separation: `routes -> controllers -> services -> models -> database`.
- Models own SQL and return data; services own validation/business rules; controllers own HTTP responses.
- Use parameterized SQL for values. Dynamic identifiers must come from a fixed allowlist.
- Do not add MongoDB, Mongoose, or a second persistence layer.

## Data ownership

- Shared learning content: Vocabulary, Grammar, Sentence, Listening, Speaking, Topic and TTSVoice.
- User identity/session: User.
- Private learning records: separate progress/attempt tables keyed by authenticated user ID.
- Do not place user progress inside shared content.
- Preserve `ListeningProgress.results[].answer` as the selected answer text, not an option index.
- Do not store user audio recordings in learning-content or progress records.

## Query performance

- Never use `SELECT *`. Select only the columns required by the endpoint/UI.
- Keep summary/list endpoints narrow; load full detail and relationship data only for detail requests.
- Avoid per-item query loops for read endpoints. Prefer joins/aggregates or a bounded number of relationship queries.
- Add indexes for foreign keys, unique lookup fields, and common filters/orderings.
- Use transactions when one business operation updates related tables.
- Set safe bounds for bulk requests and paginate large collections before datasets grow.

## Logging and cache

- Route SQL through `src/configs/database.js` so every query is logged with request ID, operation label, duration and outcome.
- Never log parameter values, passwords, tokens, audio paths, or request bodies.
- Redis is approved for cache-aside on shared, relatively stable learning content only.
- Invalidate content keys after writes. Do not cache authentication, user profiles, or progress.
- A Redis outage may fall back to MySQL with an explicit warning; database errors must still surface normally.

## Security and validation

- Validate body, route parameters and enum values before database writes.
- Determine the current user from the verified application token, never from a client-supplied user ID.
- Enforce authorization on content mutations and protect all progress mutations.
- Keep SQL errors, stack traces and secrets out of client responses.
- Keep `.env` untracked; `.env.example` contains placeholders only.

## Seeds and schema

- MySQL DDL is maintained in `src/configs/schema.sql`.
- `npm run db:migrate` prepares a fresh database; `npm run db:seed` loads idempotent initial content.
- The seed dataset is generated from frontend learning content. Keep its IDs and references consistent.
- This project intentionally does not import data from MongoDB.

## Verification

- Run backend JavaScript syntax checks and the frontend `npx tsc --noEmit` after API contract changes.
- When MySQL/Redis are available, run migrations, seed twice, and exercise content/auth/progress flows.
- Do not claim a live database or device test unless it was run.
