import { formatFavoriteCount } from "./format.js";
export const CARD_ACTIONS = ["favorite", "toggle-description"];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
export function handleCatalogClick(event, list, counter) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest("[data-action]");
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    if (!list.contains(button)) {
        return;
    }
    const card = button.closest(".card");
    const action = button.dataset.action;
    if (card === null || !isCardAction(action)) {
        return;
    }
    runAction(action, button, card, list, counter);
}
export function updateFavoriteCount(counter, list) {
    const count = list.querySelectorAll("[data-action='favorite'][aria-pressed='true']").length;
    counter.textContent = formatFavoriteCount(count);
}
function runAction(action, button, card, list, counter) {
    switch (action) {
        case "favorite":
            toggleFavorite(button);
            updateFavoriteCount(counter, list);
            break;
        case "toggle-description":
            toggleDescription(button, card);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
function toggleFavorite(button) {
    const pressed = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!pressed));
    button.setAttribute("aria-label", pressed ? "У вибране" : "Прибрати з вибраного");
}
function toggleDescription(button, card) {
    const controls = button.getAttribute("aria-controls");
    if (controls === null) {
        return;
    }
    const panel = card.querySelector(`#${CSS.escape(controls)}`);
    if (!(panel instanceof HTMLElement)) {
        return;
    }
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
    button.setAttribute("aria-label", expanded ? "Показати опис" : "Сховати опис");
}
//# sourceMappingURL=actions.js.map