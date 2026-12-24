import { pictureHosts } from "@/config/pictureHosts";

export type PictureProblem = "empty" | "invalid" | "notAllowed";

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/** Says why the site cannot use this picture address, or null when it can. */
export function findPictureProblem(url: string): PictureProblem | null {
  const address = url.trim();
  if (!address) return "empty";

  // `new URL` repairs addresses such as "https:example.com"; those are not complete.
  const parsed = /^https:\/\//i.test(address) ? parseUrl(address) : null;
  if (!parsed) return "invalid";

  const hasExtras = Boolean(parsed.port || parsed.username || parsed.password);
  if (hasExtras || !pictureHosts().includes(parsed.hostname)) return "notAllowed";

  return null;
}

/** A GIF is an address whose path ends in `.gif`; what follows `?` or `#` does not count. */
export function isGif(url: string): boolean {
  return /\.gif$/i.test(parseUrl(url.trim())?.pathname ?? "");
}
