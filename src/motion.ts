const TRANSITION_PREFIX = "item-photo-";

export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function canUseViewTransitions(): boolean {
  return typeof document.startViewTransition === "function" && !prefersReducedMotion();
}

export async function updateWithTransition(update: () => void): Promise<void> {
  if (!canUseViewTransitions()) {
    update();
    return;
  }

  const transition = document.startViewTransition(() => {
    update();
  });

  try {
    await transition.finished;
  } catch {
    // Перехід могли пропустити; оновлення DOM уже виконано в колбеку.
  }
}

export function buildTransitionName(id: string): string {
  const safe = id
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const body = safe === "" ? "item" : safe;
  return `${TRANSITION_PREFIX}${body}`;
}

export function setTransitionName(element: HTMLElement, id: string): void {
  element.style.viewTransitionName = buildTransitionName(id);
}
