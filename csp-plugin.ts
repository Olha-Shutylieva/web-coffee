import { createHash } from "node:crypto";
import type { Plugin } from "vite";

const SCRIPT_PATTERN = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const SRC_ATTR_PATTERN = /\bsrc\s*=/i;

export const REQUIRED_DIRECTIVES = [
  "default-src",
  "script-src",
  "style-src",
  "img-src",
  "font-src",
  "connect-src",
  "media-src",
  "object-src",
  "base-uri",
  "form-action",
] as const;

export function hashInlineScripts(html: string): string[] {
  const hashes: string[] = [];
  const seen = new Set<string>();
  const normalized = html.replaceAll("\r\n", "\n").replaceAll("\r", "\n");

  for (const match of normalized.matchAll(SCRIPT_PATTERN)) {
    const attrs = match[1] ?? "";
    const body = match[2] ?? "";
    if (SRC_ATTR_PATTERN.test(attrs)) {
      continue;
    }
    const digest = createHash("sha256").update(body, "utf8").digest("base64");
    const token = `'sha256-${digest}'`;
    if (!seen.has(token)) {
      seen.add(token);
      hashes.push(token);
    }
  }

  return hashes;
}

export function buildPolicy(hashes: readonly string[]): string {
  const scriptSrc = ["'self'", ...hashes].join(" ");
  return [
    "default-src 'none'",
    `script-src ${scriptSrc}`,
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' http://localhost:3000 http://127.0.0.1:3000",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

export function applyCspMeta(html: string): string {
  const policy = buildPolicy(hashInlineScripts(html));
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}" />`;
  if (/http-equiv\s*=\s*["']Content-Security-Policy["']/i.test(html)) {
    return html.replace(
      /<meta\b[^>]*http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*>/i,
      meta,
    );
  }
  return html.replace(/<head([^>]*)>/i, `<head$1>\n    ${meta}`);
}

export function cspPlugin(): Plugin {
  return {
    name: "csp-meta",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return applyCspMeta(html);
      },
    },
  };
}
