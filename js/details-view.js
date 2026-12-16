import { renderDetails } from "./details.js";
export function renderDetailsState(regions, content, onRetry) {
    renderDetails(regions, content);
    if (content.status !== "error" || !content.canRetry) {
        return;
    }
    const button = regions.container.querySelector("[data-action='retry']");
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    button.addEventListener("click", () => {
        onRetry();
    });
}
//# sourceMappingURL=details-view.js.map