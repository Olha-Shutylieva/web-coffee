import { renderDetails, type DetailsContent, type DetailsRegions } from "./details.js";

export function renderDetailsState(
  regions: DetailsRegions,
  content: DetailsContent,
  onRetry: () => void,
): void {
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
