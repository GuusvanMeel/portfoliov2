import { describe, expect, test } from "vitest";
import { pictureHosts } from "@/config/pictureHosts";
import { findPictureProblem, isGif } from "@/features/images/pictureAddress";

const allowed = "https://res.cloudinary.com/demo/image/upload/v1/portfolio.png";
const supabaseHost = pictureHosts().find((host) => host.endsWith(".supabase.co"));

describe("findPictureProblem", () => {
  test("accepts Cloudinary and the connected Supabase project", () => {
    expect(supabaseHost).toBeTruthy();
    expect(findPictureProblem(allowed)).toBeNull();
    expect(
      findPictureProblem(`https://${supabaseHost}/storage/v1/object/public/a/b.png`),
    ).toBeNull();
  });

  test("ignores spaces around the address and capitals in the host", () => {
    expect(findPictureProblem(`  ${allowed} `)).toBeNull();
    expect(findPictureProblem("https://RES.Cloudinary.com/demo/image/upload/a.png")).toBeNull();
  });

  test.each(["", "   "])("calls %j empty", (url) => {
    expect(findPictureProblem(url)).toBe("empty");
  });

  test.each([
    "portfolio",
    "res.cloudinary.com/demo/image/upload/a.png",
    "/local/image.png",
    "https://",
    "https:res.cloudinary.com/demo/image/upload/a.png",
    "http://res.cloudinary.com/demo/image/upload/a.png",
    "javascript:alert(1)",
    "data:image/png;base64,AAAA",
  ])("calls %s invalid", (url) => {
    expect(findPictureProblem(url)).toBe("invalid");
  });

  test.each([
    "https://example.com/a.png",
    "https://cloudinary.com/a.png",
    "https://evil-res.cloudinary.com/a.png",
    "https://res.cloudinary.com.example.com/a.png",
    "https://example.com/res.cloudinary.com/a.png",
    "https://other-project.supabase.co/a.png",
    "https://res.cloudinary.com:8443/a.png",
    "https://user@res.cloudinary.com/a.png",
    "https://user:secret@res.cloudinary.com/a.png",
    "https://res.cloudinary.com@example.com/a.png",
  ])("does not allow %s", (url) => {
    expect(findPictureProblem(url)).toBe("notAllowed");
  });
});

describe("isGif", () => {
  test.each([
    "https://res.cloudinary.com/demo/image/upload/demo.gif",
    "https://res.cloudinary.com/demo/image/upload/DEMO.GIF",
    "https://res.cloudinary.com/demo/image/upload/demo.gif?v=2",
    "https://res.cloudinary.com/demo/image/upload/demo.gif#start",
    " https://res.cloudinary.com/demo/image/upload/demo.gif ",
  ])("recognizes %s", (url) => {
    expect(isGif(url)).toBe(true);
  });

  test.each([
    allowed,
    "https://res.cloudinary.com/demo.gif/image.png",
    "https://res.cloudinary.com/demo/image.png?name=demo.gif",
    "https://res.cloudinary.com/demo/image.png#demo.gif",
    "https://res.cloudinary.com/demo/gif",
    "",
  ])("does not see %j as a GIF", (url) => {
    expect(isGif(url)).toBe(false);
  });
});
