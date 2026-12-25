const storageKey = "notepad";

export const longestNote = 100_000;

/** The text during this visit. Also there when the browser does not allow storing. */
let note: string | null = null;

/** The text the visitor wrote, now or during an earlier visit. */
export function readNote() {
  if (note === null) {
    try {
      note = localStorage.getItem(storageKey) ?? "";
    } catch {
      note = "";
    }
  }

  return note;
}

/** Keeps the text in the browser of the visitor. It is never sent anywhere. */
export function saveNote(text: string) {
  note = text;

  try {
    if (text) localStorage.setItem(storageKey, text);
    else localStorage.removeItem(storageKey);
  } catch {
    // Storing is off or full: the text stays until the page is closed.
  }
}
