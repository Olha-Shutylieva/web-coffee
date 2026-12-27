const TRANSITION_PREFIX = "item-photo-";
export function prefersReducedMotion() {
    return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function canUseViewTransitions() {
    return typeof document.startViewTransition === "function" && !prefersReducedMotion();
}
export async function updateWithTransition(update) {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    const transition = document.startViewTransition(() => {
        update();
    });
    try {
        await transition.finished;
    }
    catch {
        // Перехід могли пропустити; оновлення DOM уже виконано в колбеку.
    }
}
export function buildTransitionName(id) {
    const safe = id.trim().replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
    const body = safe === "" ? "item" : safe;
    return `${TRANSITION_PREFIX}${body}`;
}
export function setTransitionName(element, id) {
    element.style.viewTransitionName = buildTransitionName(id);
}
//# sourceMappingURL=motion.js.map