/**
 * Whether visitors can play Pinball. Its table, pictures and sounds belong to others: with `false` the
 * icon is gone and its files can no longer be downloaded.
 */
export const pinballIsOnline = true;

/** Addresses that exist in `public/`, but that visitors may not get. */
export const hiddenAddresses = (pinballOnline: boolean) =>
  pinballOnline ? [] : [{ source: "/pinball/:path*", destination: "/pinball-is-offline" }];
