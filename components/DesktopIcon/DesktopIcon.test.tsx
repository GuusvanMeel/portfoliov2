import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import DesktopIcon from "@/components/DesktopIcon/DesktopIcon";
import { ThemeProvider } from "@/features/theme/ThemeProvider";

const onSelect = vi.fn<(id: string) => void>();
const onOpen = vi.fn();
const onApproach = vi.fn();
const icon = () => page.getByRole("button", { name: "Test.exe" });

beforeEach(async () => {
  vi.clearAllMocks();
  await render(
    <ThemeProvider initialTheme="Win98" hasThemeCookie>
      <button type="button">Before</button>
      <DesktopIcon
        id="test"
        label="Test.exe"
        themeIcon="notepad"
        selected={false}
        onSelect={onSelect}
        onOpen={onOpen}
        onApproach={onApproach}
      />
    </ThemeProvider>,
  );
});
afterEach(() => cleanup());

const tabToIcon = async () => {
  await page.getByRole("button", { name: "Before" }).click();
  await userEvent.keyboard("{Tab}");
  await expect.element(icon()).toHaveFocus();
};

describe("DesktopIcon", () => {
  test("is selected by a click and opened by a double-click", async () => {
    await icon().click();
    expect(onSelect).toHaveBeenCalledWith("test");
    expect(onOpen).not.toHaveBeenCalled();

    await icon().dblClick();
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  test("is opened and selected by Enter", async () => {
    await tabToIcon();
    await userEvent.keyboard("{Enter}");

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  test("is only selected by Space", async () => {
    await tabToIcon();
    await userEvent.keyboard(" ");

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
  });

  test("opens once while Enter is held down", async () => {
    await tabToIcon();
    await userEvent.keyboard("{Enter>5/}");

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  test("tells when the visitor points at it or reaches it with the keyboard", async () => {
    await tabToIcon();
    expect(onApproach).toHaveBeenCalledTimes(1);

    await icon().hover();
    expect(onApproach).toHaveBeenCalledTimes(2);
  });

  test("shows the chosen icon of the theme", async () => {
    expect(icon().element().querySelector("img")?.getAttribute("src")).toBe(
      "/icons/Win98/Notepad.png",
    );
  });
});
