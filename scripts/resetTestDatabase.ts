// Resets the TEST database to the committed seed: test users exist with the configured
// passwords, and the projects table holds exactly the seed rows.
// Usage: npm run test:db:reset   (also called by Cypress before every spec file)
//        npm run test:db:users   (only the test users; safe next to end-to-end tests with the
//                                 same passwords)
// Refuses while the pipeline on GitHub is running, see pipelineGuard.ts.
// Runs in plain Node, so only relative `.ts` imports are used.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  loadLocalTestEnvFile,
  readTestEnvironment,
  type TestEnvironment,
} from "../lib/testEnvironment.ts";
import { seedProjectRows } from "../supabase/seed/projects.ts";
import { refuseWhilePipelineRuns } from "./pipelineGuard.ts";

const withoutSession = { auth: { persistSession: false, autoRefreshToken: false } };

/** Checks a password with a client of its own, so the admin client keeps its service role. */
async function canSignIn(config: TestEnvironment, email: string, password: string) {
  const visitor = createClient(config.supabaseUrl, config.anonKey, withoutSession);
  const { error } = await visitor.auth.signInWithPassword({ email, password });
  if (!error) {
    await visitor.auth.signOut({ scope: "local" });
    return true;
  }
  if (error.code === "invalid_credentials") return false;

  // Such as too many sign-ins in a few minutes. That says nothing about the password.
  throw new Error(`checking the password of ${email} failed: ${error.message}`);
}

async function ensureUser(
  admin: SupabaseClient,
  config: TestEnvironment,
  email: string,
  password: string,
) {
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw new Error(`listing test users failed: ${error.message}`);

  const existing = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
  if (existing) {
    // Setting a password signs the user out everywhere, also when it is the same one. Lighthouse
    // may be signed in at the same time, so only do it when the password is really different.
    if (await canSignIn(config, email, password)) return;

    const { error: updateError } = await admin.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
    });
    if (updateError) throw new Error(`updating ${email} failed: ${updateError.message}`);
    return;
  }

  const { error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createError) throw new Error(`creating ${email} failed: ${createError.message}`);
}

function createAdminClient(config: TestEnvironment) {
  return createClient(config.supabaseUrl, config.serviceRoleKey, withoutSession);
}

async function ensureTestUsers(config: TestEnvironment) {
  const admin = createAdminClient(config);

  await ensureUser(admin, config, config.adminEmail, config.adminPassword);
  await ensureUser(admin, config, config.userEmail, config.userPassword);
}

/** Puts back the seed projects and leaves the test users alone. */
export async function resetTestProjects(
  env: Record<string, string | undefined> = process.env,
): Promise<number> {
  const admin = createAdminClient(readTestEnvironment(env));

  const { error: deleteError } = await admin.from("projects").delete().not("id", "is", null);
  if (deleteError) throw new Error(`clearing projects failed: ${deleteError.message}`);

  const { data, error: insertError } = await admin
    .from("projects")
    .insert(seedProjectRows)
    .select("id");
  if (insertError) throw new Error(`inserting seed projects failed: ${insertError.message}`);

  return data?.length ?? 0;
}

export async function resetTestDatabase(
  env: Record<string, string | undefined> = process.env,
): Promise<{ projects: number; users: number }> {
  await ensureTestUsers(readTestEnvironment(env));

  return { projects: await resetTestProjects(env), users: 2 };
}

const isDirectRun = process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/resetTestDatabase.ts");

if (isDirectRun) {
  loadLocalTestEnvFile();
  const run = async () => {
    await refuseWhilePipelineRuns();
    if (process.argv.includes("--users-only")) {
      await ensureTestUsers(readTestEnvironment());
      return "Test users are ready";
    }
    const { projects, users } = await resetTestDatabase();
    return `Seeded ${projects} projects, ${users} test users`;
  };

  run()
    .then((result) => console.log(result))
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    });
}
