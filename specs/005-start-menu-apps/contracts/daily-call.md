# Contract: Daily Call

## Workflow `.github/workflows/keep-databases-active.yml`

| Part        | Value                                                                              |
| ----------- | ---------------------------------------------------------------------------------- |
| Name        | `Keep databases active`                                                            |
| Schedule    | `23 4 * * *` (04:23 UTC every day; not at the start of an hour, when GitHub is busy) |
| By hand     | `workflow_dispatch`, without inputs                                                |
| Permissions | `contents: read`                                                                   |
| Steps       | Checkout, Node.js 22, `node scripts/keepDatabasesActive.ts`; no `npm ci`           |
| Time limit  | 5 minutes                                                                          |

It is a separate workflow without a concurrency group, so it cannot start, delay or fail the CI
pipeline.

| Variable for the script  | Existing secret                 |
| ------------------------ | ------------------------------- |
| `LIVE_SUPABASE_URL`      | `NEXT_PUBLIC_SUPABASE_URL`      |
| `LIVE_SUPABASE_ANON_KEY` | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `TEST_SUPABASE_URL`      | `TEST_SUPABASE_URL`             |
| `TEST_SUPABASE_ANON_KEY` | `TEST_SUPABASE_ANON_KEY`        |

No new secrets. The service role key is not used, so the script could not change data if it tried.

## Script `scripts/keepDatabasesActive.ts`

```ts
const readsPerDatabase = 5;

type DatabaseTarget = { name: "live" | "test"; url?: string; anonKey?: string };
type CallResult = { name: string; ok: true } | { name: string; ok: false; reason: string };

function readTargets(env: Record<string, string | undefined>): DatabaseTarget[];
function keepDatabaseActive(target: DatabaseTarget, request?: typeof fetch): Promise<CallResult>;
function keepDatabasesActive(targets: DatabaseTarget[], request?: typeof fetch): Promise<CallResult[]>;
```

Per database, 5 times after each other:

```text
GET <url>/rest/v1/projects?select=id&limit=1
apikey: <anon key>
Authorization: Bearer <anon key>
```

- Only `GET` is used. Each request has a time limit of 30 seconds.
- An empty list is a success: visitors may only read visible projects, and there may be none.
- The first request that fails makes that database fail. The other database is always called too.
- A missing URL or key makes that database fail with `missing settings`; no request is sent.

## Output

```text
live: 5 reads succeeded
::error::test: failed (HTTP 540)
```

- Exit code 0 when both succeed, otherwise 1, which GitHub shows as a failed run.
- Only the name and a fixed reason are printed: never a URL, a key, an answer or an error text from the
  network, because those can contain the address.
