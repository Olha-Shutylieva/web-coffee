import { calculateStats, countByCategory } from "./collection.js";
import { items } from "./data.js";
import { requireElement } from "./dom.js";
import { renderStats } from "./stats.js";
const stats = requireElement(".stats", HTMLDListElement);
renderStats(stats, calculateStats(items), countByCategory(items));
//# sourceMappingURL=admin.js.map