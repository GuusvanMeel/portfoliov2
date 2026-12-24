import { expect, test } from "vitest";
import { hiddenAddresses } from "@/config/games";

test("hides the files of Pinball only when it is offline", () => {
  expect(hiddenAddresses(true)).toEqual([]);
  expect(hiddenAddresses(false)).toEqual([
    { source: "/pinball/:path*", destination: "/pinball-is-offline" },
  ]);
});
