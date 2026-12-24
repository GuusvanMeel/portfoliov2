// The only list of places the site may load project pictures from. Read by next.config.ts, which
// runs outside the app, so this file has no `@/` imports.

const liveSupabaseHost = "nstelphunkyedurxjmey.supabase.co";

/** The Supabase project the app is connected to: the live one in production, the test one in tests. */
function supabaseHost(): string {
  // Component tests run in a browser without `process`.
  if (typeof process === "undefined") return liveSupabaseHost;

  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname || liveSupabaseHost;
  } catch {
    return liveSupabaseHost;
  }
}

export function pictureHosts(): readonly string[] {
  return ["res.cloudinary.com", supabaseHost()];
}
