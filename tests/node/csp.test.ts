/**
 * @vitest-environment node
 */
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  REQUIRED_DIRECTIVES,
  applyCspMeta,
  buildPolicy,
  hashInlineScripts,
} from "../../csp-plugin";

describe("hashInlineScripts", () => {
  it("обчислює хеш відомого рядка", () => {
    const html = "<html><head><script>alert(1)</script></head></html>";
    const digest = createHash("sha256").update("alert(1)", "utf8").digest("base64");
    expect(hashInlineScripts(html)).toEqual([`'sha256-${digest}'`]);
  });

  it("повертає порожній список для сторінки без вбудованих скриптів", () => {
    const html = '<html><head><script type="module" src="/src/main.ts"></script></head></html>';
    expect(hashInlineScripts(html)).toEqual([]);
  });
});

describe("buildPolicy", () => {
  it.each([...REQUIRED_DIRECTIVES])("містить обов'язкову директиву %s", (directive) => {
    expect(buildPolicy([])).toContain(`${directive} `);
  });

  it("не дозволяє unsafe-inline і unsafe-eval у script-src", () => {
    const policy = buildPolicy(["'sha256-abc'"]);
    expect(policy).toContain("script-src 'self' 'sha256-abc'");
    expect(policy).not.toContain("'unsafe-inline'");
    expect(policy).not.toContain("'unsafe-eval'");
  });
});

describe("applyCspMeta", () => {
  it("додає метадані політики з хешем вбудованого скрипта", () => {
    const html = "<html><head><script>alert(1)</script></head><body></body></html>";
    const result = applyCspMeta(html);
    expect(result).toContain('http-equiv="Content-Security-Policy"');
    expect(result).toContain(hashInlineScripts(html)[0] ?? "");
  });
});
