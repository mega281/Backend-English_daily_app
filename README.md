# English Daily Backend

REST API built with Node.js, Express, MySQL (`mysql2`) and Redis. The backend keeps the MVC flow:

```text
routes -> controllers -> services -> models -> MySQL
                               \-> Redis cache for shared content reads
```

## Local setup

1. Create `.env` from `.env.example` if one does not exist. If `.env` already exists, merge in its MySQL/Redis settings and preserve the existing Google/JWT/Gemini values. Never commit `.env`.
2. Start local services:

   ```powershell
   docker compose up -d --wait
   ```

3. Install packages and prepare a fresh database:

   ```powershell
   npm install
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

The seed command loads the learning content exported from the frontend into MySQL. It is safe to run again and does not create duplicate content.
The seed includes 700 additional original vocabulary records (100 memberships for each of the 17 topics) and 20 Listening lessons.

The local Compose configuration binds MySQL and Redis to loopback only. Its default credentials are for local development; replace them for any shared or deployed environment.
For an existing MySQL data volume, changing `MYSQL_USER` or `MYSQL_PASSWORD` in `.env` does not change the account already stored in MySQL; keep using the credentials from the volume's initial setup.

For the Expo app, set `EXPO_PUBLIC_URL_BACKEND` in the frontend `.env` to the backend origin without `/api` (for example, `http://localhost:5000`). Use `http://10.0.2.2:5000` from an Android emulator, or the development computer's LAN IP from a physical device. Restart Expo with `npx expo start -c` after changing it.

## Database and query conventions

- MySQL connection settings are read from `MYSQL_*`; Redis uses `REDIS_URL`.
- Set `MYSQL_SSL=true` for a managed database that requires TLS. MySQL2 validates the server certificate using trusted CA certificates; do not disable certificate verification. For TiDB Cloud in Docker, install/use the system CA bundle and set `MYSQL_SSL_CA=/etc/ssl/cert.pem`.
- Every SQL execution goes through `src/configs/database.js` and emits one structured log entry with request ID, query label, normalized statement, duration, result count and success/error code. Bound parameter values, tokens and credentials are not logged.
- Model queries select explicit columns. Summary endpoints return only fields needed by their UI; detail endpoints fetch the additional fields and references they need.
- Content GET endpoints use Redis cache-aside with a 15-minute TTL. Content writes invalidate the relevant cache prefixes. User/session/progress data is not cached. If Redis is unavailable, the API logs the fallback and reads from MySQL.
- Schema definitions are in `src/configs/schema.sql`. After changing the schema, update the SQL and seed as needed, then run `npm run db:migrate`.
- There is no MongoDB data import: this setup starts with a fresh MySQL schema and the supplied seed content.

## API

All routes are mounted under `/api`.

- Authentication: `/auth/login`, `/auth/me`, `/auth/renew-access-token`, `/auth/logout`
- Topics: `/topic`
- Vocabulary: `/vocabulary` (20-item default pages; use `limit` and `offset` for pagination)
- Grammar: `/grammar`
- Sentences: `/sentence`
- Listening: `GET /listening` returns lesson scripts and options without answer keys; authenticated users submit graded attempts to `POST /listening/:listeningId/attempt` and read history from `GET /listening/attempts`.
- Speaking: `GET /speaking` returns prompts and whether Gemini scoring is configured; authenticated users save a recording attempt to `POST /speaking/:speakingId/attempt` and read history from `GET /speaking/attempts`. Gemini scoring is optional and uses `GEMINI_API_KEY`; attempts are still saved when scoring is unavailable or explicitly skipped.
- User progress: `/progress/vocabulary`, `/progress/grammar`, `/progress/sentence`
- AI: `/ai/grammar`, `/ai/pronunciation`

Content reads are available to the app. Content create/update/delete endpoints require an authenticated `admin` or `manager`. New users default to `user`; provision an administrator through a controlled database operation.

## Checks

```powershell
npm test
npm run db:migrate
npm run db:seed
```

The automated tests use mocks/in-process HTTP and do not require MySQL, Redis, or AI credentials. See [introduce.md](./introduce.md) for what each test checks, how to run the frontend tests, and recommended next stages.

The frontend API response shape remains compatible with the existing Expo app. The frontend client maps MySQL string IDs into its typed `id` fields.
