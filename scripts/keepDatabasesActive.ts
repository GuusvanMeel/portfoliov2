// Reads a few times from the live and the test database, so Supabase does not pause them for
// inactivity. Runs every day in .github/workflows/keep-databases-active.yml.
// Runs in plain Node without packages, so it needs no `npm ci`. It only prints fixed texts:
// error messages of the network can contain the address.

export const readsPerDatabase = 5;
const timeLimitMs = 30_000;

export type DatabaseTarget = { name: "live" | "test"; url?: string; anonKey?: string };
export type CallResult = { name: string; ok: true } | { name: string; ok: false; reason: string };

export function readTargets(env: Record<string, string | undefined>): DatabaseTarget[] {
  return [
    {
      name: "live",
      url: env.LIVE_SUPABASE_URL?.trim(),
      anonKey: env.LIVE_SUPABASE_ANON_KEY?.trim(),
    },
    {
      name: "test",
      url: env.TEST_SUPABASE_URL?.trim(),
      anonKey: env.TEST_SUPABASE_ANON_KEY?.trim(),
    },
  ];
}

async function keepDatabaseActive(
  { name, url, anonKey }: DatabaseTarget,
  request: typeof fetch,
): Promise<CallResult> {
  if (!url || !anonKey) return { name, ok: false, reason: "missing settings" };

  try {
    for (let read = 0; read < readsPerDatabase; read += 1) {
      const response = await request(
        `${url.replace(/\/+$/, "")}/rest/v1/projects?select=id&limit=1`,
        {
          headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
          signal: AbortSignal.timeout(timeLimitMs),
        },
      );
      if (!response.ok) return { name, ok: false, reason: `HTTP ${response.status}` };
      await response.text();
    }
    return { name, ok: true };
  } catch {
    return { name, ok: false, reason: "no answer" };
  }
}

/** Calls every database, also when another one fails. */
export function keepDatabasesActive(
  targets: DatabaseTarget[],
  request: typeof fetch = fetch,
): Promise<CallResult[]> {
  return Promise.all(targets.map((target) => keepDatabaseActive(target, request)));
}

export function reportLines(results: CallResult[]): string[] {
  return results.map((result) =>
    result.ok
      ? `${result.name}: ${readsPerDatabase} reads succeeded`
      : `::error::${result.name}: failed (${result.reason})`,
  );
}

const isDirectRun = process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/keepDatabasesActive.ts");

if (isDirectRun) {
  const results = await keepDatabasesActive(readTargets(process.env));
  reportLines(results).forEach((line) => console.log(line));
  if (results.some((result) => !result.ok)) process.exitCode = 1;
}
