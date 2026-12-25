// Keeps a local run off the test database while the pipeline on GitHub uses it. Both empty and fill
// the same tables, and each sets its own passwords, so the other one can no longer sign in.
// Runs in plain Node, so only relative `.ts` imports are used.

const runsUrl =
  "https://api.github.com/repos/GuusvanMeel/portfoliov2/actions/workflows/main.yml/runs?per_page=10";
const timeLimitMs = 10_000;
/** GitHub gives the same answer for a minute, and allows 60 questions an hour without signing in. */
const answerIsValidMs = 60_000;

type Run = { status: string; html_url: string };

let lastFree = -Infinity;

/** Fails while a run of the pipeline is waiting or going. The pipeline itself is never stopped. */
export async function refuseWhilePipelineRuns(
  env: Record<string, string | undefined> = process.env,
  request: typeof fetch = fetch,
  now: number = Date.now(),
): Promise<void> {
  if (env.CI || now - lastFree < answerIsValidMs) return;

  let runs: Run[];
  try {
    const response = await request(runsUrl, { signal: AbortSignal.timeout(timeLimitMs) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    runs = ((await response.json()) as { workflow_runs: Run[] }).workflow_runs;
  } catch {
    // Without internet, or after too many questions: tests must still be possible.
    console.warn("Could not ask GitHub whether the pipeline is running. Check it yourself.");
    lastFree = now;
    return;
  }

  const busy = runs.find(({ status }) => status !== "completed");
  if (busy) {
    throw new Error(
      `The pipeline is using the test database. Try again when it is finished: ${busy.html_url}`,
    );
  }
  lastFree = now;
}
