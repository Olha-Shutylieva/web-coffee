import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

const INCLUDE_PATTERN = /<!--\s*include:\s*([^\s]+)\s*-->/g;
const FILE_NAME_PATTERN = /^[A-Za-z0-9._-]+\.html$/;

export type PartialLoader = (fileName: string) => string;

export function isPartialFileName(value: string): boolean {
  return FILE_NAME_PATTERN.test(value);
}

export function includePartials(html: string, loadPartial: PartialLoader): string {
  return html.replace(INCLUDE_PATTERN, (_match, rawName: string) => {
    if (!isPartialFileName(rawName)) {
      throw new Error(`Директива include приймає лише ім'я файлу без шляху: ${rawName}`);
    }
    return loadPartial(rawName);
  });
}

export function pageFileName(pagePath: string): string {
  const normalized = pagePath.replaceAll("\\", "/");
  const parts = normalized.split("/");
  const last = parts[parts.length - 1];
  return last === undefined || last === "" ? "index.html" : last;
}

export function currentNavTarget(pagePath: string): string {
  const fileName = pageFileName(pagePath);
  if (fileName === "admin-edit.html") {
    return "admin.html";
  }
  if (fileName === "details.html") {
    return "index.html";
  }
  return fileName;
}

function isNavLink(attrs: string): boolean {
  return /\bclass\s*=\s*"[^"]*\b(?:site-nav__link|site-footer__link)\b[^"]*"/.test(attrs);
}

export function markCurrentPage(html: string, pagePath: string): string {
  const current = currentNavTarget(pagePath);
  return html.replace(/<a\b([^>]*?)>/g, (full, attrs: string) => {
    if (!isNavLink(attrs)) {
      return full;
    }
    const hrefMatch = /\bhref\s*=\s*"([^"]*)"/.exec(attrs);
    if (hrefMatch === null) {
      return full;
    }
    const href = hrefMatch[1] ?? "";
    const target = href.split("?")[0]?.split("#")[0] ?? "";
    const fileName = pageFileName(target);
    const withoutCurrent = attrs.replace(/\saria-current="page"/g, "");
    if (fileName === current) {
      return `<a${withoutCurrent} aria-current="page">`;
    }
    return `<a${withoutCurrent}>`;
  });
}

export function renderPage(html: string, pagePath: string, loadPartial: PartialLoader): string {
  return markCurrentPage(includePartials(html, loadPartial), pagePath);
}

export function createPartialLoader(partialsDir: string): PartialLoader {
  return (fileName: string): string => {
    const filePath = resolve(partialsDir, fileName);
    try {
      return readFileSync(filePath, "utf8");
    } catch {
      throw new Error(`Не знайдено фрагмент ${fileName}`);
    }
  };
}

export function htmlPartials(partialsDir = resolve(import.meta.dirname, "partials")): Plugin {
  const loadPartial = createPartialLoader(partialsDir);
  return {
    name: "html-partials",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        return renderPage(html, ctx.filename, loadPartial);
      },
    },
    configureServer(server) {
      server.watcher.add(partialsDir);
    },
    handleHotUpdate({ file, server }) {
      const normalized = file.replaceAll("\\", "/");
      if (normalized.includes("/partials/")) {
        server.ws.send({ type: "full-reload", path: "*" });
        return [];
      }
      return undefined;
    },
  };
}
