const SAFE_PROTOCOLS = new Set(["http:", "https:"]);
const FALLBACK_BASE = "https://web-coffee.invalid/";
const SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z+\-.]*:/;

export function toSafeUrl(value: string, base = FALLBACK_BASE): string | null {
  const trimmed = value.trim();
  if (trimmed === "") {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed, base);
  } catch {
    return null;
  }

  if (!SAFE_PROTOCOLS.has(parsed.protocol)) {
    return null;
  }

  if (!SCHEME_PATTERN.test(trimmed)) {
    return trimmed;
  }

  return parsed.href;
}

export function assignSafeHref(anchor: HTMLAnchorElement, value: string): boolean {
  const safe = toSafeUrl(value);
  if (safe === null) {
    anchor.removeAttribute("href");
    return false;
  }
  anchor.href = safe;
  return true;
}

export function assignSafeSrc(
  element: HTMLImageElement | HTMLSourceElement,
  value: string,
): boolean {
  const safe = toSafeUrl(value);
  if (safe === null) {
    element.removeAttribute("src");
    return false;
  }
  element.setAttribute("src", safe);
  return true;
}

export function toSafeSrcset(srcset: string): string {
  const parts: string[] = [];
  for (const candidate of srcset.split(",")) {
    const trimmed = candidate.trim();
    if (trimmed === "") {
      continue;
    }
    const separator = trimmed.search(/\s/);
    const url = separator === -1 ? trimmed : trimmed.slice(0, separator);
    const descriptor = separator === -1 ? "" : trimmed.slice(separator);
    const safe = toSafeUrl(url);
    if (safe !== null) {
      parts.push(`${safe}${descriptor}`);
    }
  }
  return parts.join(", ");
}
