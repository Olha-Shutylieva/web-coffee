import { lookupItem } from "./collection.js";
import { items } from "./data.js";
import { readItemId, renderDetails } from "./details.js";
import { requireElement } from "./dom.js";
const container = requireElement("#item", HTMLDivElement);
const crumb = requireElement("#crumb-current", HTMLAnchorElement);
const review = requireElement("#review", HTMLElement);
const result = lookupItem(items, readItemId(window.location.search));
renderDetails(container, crumb, review, result);
//# sourceMappingURL=details-page.js.map