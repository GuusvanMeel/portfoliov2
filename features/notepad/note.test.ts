import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

let pages = 0;

/** The note as it is after loading the page: nothing in memory yet. */
async function loadPage() {
  pages += 1;
  // Another address gives a new copy of the module.
  const address = `/features/notepad/note.ts?page=${pages}`;
  return import(/* @vite-ignore */ address) as Promise<typeof import("@/features/notepad/note")>;
}

const special = "  <b>&amp;</b>\n\n\tlast line 😀 ";

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("note", () => {
  test("is empty at first", async () => {
    const { readNote } = await loadPage();

    expect(readNote()).toBe("");
  });

  test("is exactly the same during the visit and after loading the page again", async () => {
    const { readNote, saveNote } = await loadPage();
    saveNote(special);

    expect(readNote()).toBe(special);
    expect((await loadPage()).readNote()).toBe(special);
  });

  test("keeps the longest text", async () => {
    const { longestNote, saveNote } = await loadPage();
    const text = "é".repeat(longestNote);
    saveNote(text);

    expect((await loadPage()).readNote() === text).toBe(true);
  });

  test("leaves nothing in the browser when the text is removed", async () => {
    const { saveNote } = await loadPage();
    saveNote("something");
    saveNote("");

    expect(localStorage).toHaveLength(0);
    expect((await loadPage()).readNote()).toBe("");
  });

  test("stays during the visit when another tab saves something else", async () => {
    const { readNote, saveNote } = await loadPage();
    saveNote("mine");
    (await loadPage()).saveNote("of the other tab");

    expect(readNote()).toBe("mine");
  });

  test("works during the visit when the browser does not allow storing", async () => {
    const refuse = () => {
      throw new DOMException("Not allowed", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(refuse);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(refuse);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(refuse);
    const { readNote, saveNote } = await loadPage();

    expect(readNote()).toBe("");
    saveNote("text");
    expect(readNote()).toBe("text");
    saveNote("");
    expect(readNote()).toBe("");
  });
});
