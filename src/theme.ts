import {
  isThemePreference,
  readTheme,
  writeTheme,
  type KeyValueStorage,
  type ThemePreference,
} from "./storage.js";

export function resolveTheme(preference: ThemePreference, systemDark: boolean): "light" | "dark" {
  if (preference === "light" || preference === "dark") {
    return preference;
  }
  return systemDark ? "dark" : "light";
}

export function applyTheme(root: HTMLElement, preference: ThemePreference): void {
  if (preference === "system") {
    root.removeAttribute("data-theme");
    return;
  }
  root.setAttribute("data-theme", preference);
}

export function bindThemeSwitch(
  group: HTMLElement,
  storage: KeyValueStorage,
  root: HTMLElement,
  onWriteFailed: () => void,
): void {
  const preference = readTheme(storage);
  applyTheme(root, preference);
  syncThemeInputs(group, preference);

  group.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.name !== "theme") {
      return;
    }
    if (!isThemePreference(target.value)) {
      return;
    }
    applyTheme(root, target.value);
    if (!writeTheme(storage, target.value)) {
      onWriteFailed();
    }
  });
}

export function syncThemeInputs(group: ParentNode, preference: ThemePreference): void {
  const inputs = group.querySelectorAll("input[name='theme']");
  for (const input of inputs) {
    if (input instanceof HTMLInputElement) {
      input.checked = input.value === preference;
    }
  }
}
