import { lookupItem } from "./collection.js";
import { items } from "./data.js";
import { renderDetails, readItemId } from "./details.js";
import { requireElement } from "./dom.js";
const container = requireElement(document, "#item");
const crumb = requireElement(document, "#crumb-current");
const review = requireElement(document, "#review");
const result = lookupItem(items, readItemId(window.location.search));
renderDetails(container, crumb, review, result.status === "found" ? result.item : null);
//# sourceMappingURL=details-page.js.map