import { startCatalog } from "./catalog-page.js";
import { readDataSource } from "./config.js";
import { bindCreateForm } from "./create-form.js";
import { createService } from "./create-service.js";
import { requireElement } from "./dom.js";
import { initFileDrop } from "./file-drop.js";
import { bindCardActions, refreshFavoriteView, startShell } from "./shell.js";

startShell();
initFileDrop();

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), pageUrl.search);
const form = requireElement("#catalog-filters", HTMLFormElement);
const list = requireElement(".catalog__list", HTMLUListElement);

startCatalog(service, {
  list,
  template: requireElement("#card-template", HTMLTemplateElement),
  status: requireElement(".catalog__count", HTMLParagraphElement),
  empty: requireElement("#catalog-empty", HTMLDivElement),
  emptyMessage: requireElement("#catalog-empty-message", HTMLParagraphElement),
  emptyReset: requireElement("#catalog-empty-reset", HTMLButtonElement),
  error: requireElement("#catalog-error", HTMLDivElement),
  errorMessage: requireElement("#catalog-error-message", HTMLParagraphElement),
  retry: requireElement("#catalog-retry", HTMLButtonElement),
  form,
  resetSort: requireElement("[data-action='reset-sort']", HTMLButtonElement, form),
  pagination: requireElement("#pagination", HTMLElement),
  heading: requireElement("#menu-title", HTMLHeadingElement),
  notice: requireElement("#catalog-notice", HTMLParagraphElement),
  pageHref: document.baseURI,
  onShown() {
    refreshFavoriteView();
  },
});

bindCardActions(list);

bindCreateForm({
  form: requireElement("#catalog-add", HTMLFormElement),
  summary: requireElement("#catalog-add-errors", HTMLDivElement),
  status: requireElement("#catalog-add-status", HTMLParagraphElement),
  service,
});
