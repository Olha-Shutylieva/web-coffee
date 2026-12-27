export function bindNav(): void {
  const button = document.querySelector(".site-header__menu-button");
  const nav = document.querySelector("#site-nav");

  if (!(button instanceof HTMLButtonElement) || !(nav instanceof HTMLElement)) {
    return;
  }

  const sync = (): void => {
    button.setAttribute("aria-expanded", String(nav.matches(":popover-open")));
  };

  button.setAttribute("aria-controls", "site-nav");
  sync();
  nav.addEventListener("toggle", sync);
}
