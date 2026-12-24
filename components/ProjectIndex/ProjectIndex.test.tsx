import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render } from "vitest-browser-react";
import ProjectIndex from "@/components/ProjectIndex/ProjectIndex";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { Project } from "@/features/projects/types";

const show = async (...projects: Project[]) =>
  (await render(<ProjectIndex projects={projects} />)).container;

const textsOf = (container: Element, selector: string) =>
  [...container.querySelectorAll(selector)].map(({ textContent }) => textContent);

describe("ProjectIndex", () => {
  afterEach(cleanup);

  test("gives the title, description and techniques of every project, in the given order", async () => {
    const container = await show(
      testProject({ id: 1, title: "Second made" }),
      testProject({
        id: 2,
        title: "First made",
        versions: [testVersion({ description: "A game", tags: ["Godot"] })],
      }),
    );

    expect(textsOf(container, "article h2")).toEqual(["Second made", "First made"]);
    const [first, second] = container.querySelectorAll("article");
    expect(first).toHaveTextContent("A retro desktop portfolio");
    expect(textsOf(first, "li")).toEqual(["Next.js", "TypeScript"]);
    expect(second).toHaveTextContent("A game");
    expect(textsOf(second, "li")).toEqual(["Godot"]);
  });

  test("gives only the newest version", async () => {
    const container = await show(
      testProject({
        versions: [
          testVersion({ name: "v2", description: "The new one" }),
          testVersion({ name: "v1", description: "The old one", tags: ["PHP"] }),
        ],
      }),
    );

    expect(container).toHaveTextContent("The new one");
    expect(container).not.toHaveTextContent("The old one");
    expect(container).not.toHaveTextContent("PHP");
  });

  test("leaves out what is missing, without an empty part", async () => {
    const container = await show(
      testProject({ versions: [testVersion({ description: "", tags: [] })] }),
    );

    expect(textsOf(container, "article > *")).toEqual(["Portfolio"]);
  });

  test("gives nothing at all without projects", async () => {
    expect((await show()).innerHTML).toBe("");
  });

  test("gives two projects with the same title both", async () => {
    const container = await show(testProject({ id: 1 }), testProject({ id: 2 }));

    expect(textsOf(container, "h2")).toEqual(["Portfolio", "Portfolio"]);
  });

  test("shows special signs as text", async () => {
    const signs = `<b>bold</b> & "quotes" </section>`;
    const container = await show(
      testProject({ title: signs, versions: [testVersion({ description: signs, tags: [signs] })] }),
    );

    expect(textsOf(container, "h2, li")).toEqual([signs, signs]);
    expect(container).toHaveTextContent(signs);
    expect(container.querySelector("b")).toBeNull();
  });

  test("has nothing that stops the keyboard", async () => {
    const container = await show(testProject());

    expect(container.querySelector("a, button, input, [tabindex]")).toBeNull();
  });
});
