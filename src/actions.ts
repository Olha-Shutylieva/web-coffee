export const CARD_ACTIONS = ["favorite", "toggle-description"] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

export function handleCatalogClick(event: MouseEvent, list: HTMLElement): void {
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
  if (action === "toggle-description") {
    toggleDescription(button, card);
  }
}

function toggleDescription(button: HTMLButtonElement, card: Element): void {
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
