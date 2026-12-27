import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { requireElement } from "./dom.js";
import { bindEditForm } from "./edit-form.js";
import { initFileDrop } from "./file-drop.js";
import { startShell } from "./shell.js";

startShell();
initFileDrop();

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), pageUrl.search);

bindEditForm({
  service,
  form: requireElement("#edit-item", HTMLFormElement),
  summary: requireElement("#edit-errors", HTMLDivElement),
  status: requireElement("#edit-status", HTMLParagraphElement),
  missing: requireElement("#edit-missing", HTMLParagraphElement),
  heading: requireElement("#edit-title", HTMLHeadingElement),
  crumb: requireElement("#crumb-current", HTMLAnchorElement),
  currentImage: requireElement("#current-image", HTMLParagraphElement),
  retry: requireElement("#edit-retry", HTMLButtonElement),
  deleteButton: requireElement("#delete-item", HTMLButtonElement),
  dialog: requireElement("#delete-dialog", HTMLDialogElement),
});
