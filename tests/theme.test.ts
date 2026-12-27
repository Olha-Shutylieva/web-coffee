import { describe, expect, it } from "vitest";
import { applyTheme, resolveTheme } from "../src/theme.js";

describe("тема оформлення", () => {
  it.each([
    { preference: "system" as const, systemDark: true, expected: "dark" },
    { preference: "system" as const, systemDark: false, expected: "light" },
    { preference: "light" as const, systemDark: true, expected: "light" },
    { preference: "dark" as const, systemDark: false, expected: "dark" },
  ])("обчислює тему $preference", ({ preference, systemDark, expected }) => {
    expect(resolveTheme(preference, systemDark)).toBe(expected);
  });

  it("ставить і знімає атрибут data-theme", () => {
    const root = document.documentElement;
    applyTheme(root, "dark");
    expect(root.getAttribute("data-theme")).toBe("dark");
    applyTheme(root, "system");
    expect(root.hasAttribute("data-theme")).toBe(false);
  });
});
