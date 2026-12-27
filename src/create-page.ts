import { calculateStats, countByCategory } from "./collection.js";
import { readDataSource } from "./config.js";
import { bindCreateForm } from "./create-form.js";
import { createService } from "./create-service.js";
import { requireElement } from "./dom.js";
import { initFileDrop } from "./file-drop.js";
import { startShell } from "./shell.js";
import { renderStats } from "./stats.js";

startShell();
initFileDrop();

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), pageUrl.search);
const stats = requireElement(".stats", HTMLDListElement);

bindCreateForm({
  form: requireElement("#add-item", HTMLFormElement),
  summary: requireElement("#add-errors", HTMLDivElement),
  status: requireElement("#add-status", HTMLParagraphElement),
  service,
  onItems(items) {
    renderStats(stats, calculateStats(items), countByCategory(items));
  },
});
