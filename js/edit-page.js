import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { requireElement } from "./dom.js";
import { bindEditForm } from "./edit-form.js";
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
//# sourceMappingURL=edit-page.js.map