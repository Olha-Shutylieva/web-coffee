import { describe, expect, it } from "vitest";
import { toSafeSrcset, toSafeUrl } from "../src/safe-url.js";

describe("toSafeUrl", () => {
  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "JAVASCRIPT:alert(1)",
    "javascript: alert(1)",
    " javascript:alert(1)",
  ])("відхиляє javascript: %s", (value) => {
    expect(toSafeUrl(value)).toBeNull();
  });

  it.each(["data:text/html,alert(1)", "data:image/svg+xml,<svg></svg>"])(
    "відхиляє data: %s",
    (value) => {
      expect(toSafeUrl(value)).toBeNull();
    },
  );

  it.each(["", "   ", "http://[", "https://"])("відхиляє некоректну адресу %s", (value) => {
    expect(toSafeUrl(value)).toBeNull();
  });

  it("приймає абсолютну адресу", () => {
    expect(toSafeUrl("https://olha-shutylieva.github.io/web-coffee/details.html?id=c1")).toBe(
      "https://olha-shutylieva.github.io/web-coffee/details.html?id=c1",
    );
  });

  it("приймає відносну адресу", () => {
    expect(toSafeUrl("details.html?id=c1")).toBe("details.html?id=c1");
    expect(toSafeUrl("/web-coffee/images/c1-640.webp")).toBe("/web-coffee/images/c1-640.webp");
  });
});

describe("toSafeSrcset", () => {
  it("лишає безпечні кандидати й відкидає javascript:", () => {
    expect(toSafeSrcset("images/c1-320.webp 320w, javascript:alert(1) 640w")).toBe(
      "images/c1-320.webp 320w",
    );
  });
});
