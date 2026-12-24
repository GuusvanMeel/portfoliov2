import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import NotFoundWindow from "@/components/NotFoundWindow/NotFoundWindow";
import { messages } from "@/content/en";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import type { ThemeName } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";

const push = vi.fn<(address: string) => void>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const text = messages.notFound;

const show = (theme: ThemeName = "WinXP") =>
  render(
    <ThemeProvider initialTheme={theme} hasThemeCookie>
      <NotFoundWindow />
    </ThemeProvider>,
  );

describe("NotFoundWindow", () => {
  beforeEach(() => push.mockReset());
  afterEach(cleanup);

  (["WinXP", "macSystem1", "Win8"] as const).forEach((theme) => {
    test(`is one window in the style of the visitor: ${theme}`, async () => {
      const { container } = await show(theme);

      const screen = container.querySelector('[data-cy="not-found"]')!;
      expect(screen).toHaveAttribute("data-theme", theme);
      expect(screen).toHaveClass(themes[theme].desktop.background);

      const windows = container.querySelectorAll('[data-cy="window"]');
      expect(windows).toHaveLength(1);
      expect(windows[0]).toHaveClass(themes[theme].window.frame);
    });
  });

  test("says what is wrong and offers one button", async () => {
    const screen = await show();

    await expect.element(screen.getByRole("heading", { level: 1 })).toHaveTextContent(text.heading);
    await expect.element(screen.getByText(text.body)).toBeVisible();
    expect(screen.getByRole("button").elements()).toHaveLength(1);
    await expect.element(screen.getByRole("button", { name: text.home })).toBeVisible();
  });

  test("has no bar and no icons", async () => {
    const { container } = await show();

    expect(
      container.querySelector('[data-cy="taskbar"], [data-cy="desktop-icon"], img'),
    ).toBeNull();
  });

  test("goes to the desktop with a click, Enter and Space", async () => {
    const screen = await show();
    const button = screen.getByRole("button");

    await button.click();
    expect(push).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{Enter}");
    expect(push).toHaveBeenCalledTimes(2);

    await userEvent.keyboard(" ");
    expect(push).toHaveBeenCalledTimes(3);
    expect(push.mock.calls).toEqual([["/"], ["/"], ["/"]]);
  });
});
