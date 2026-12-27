import { describe, expect, it, vi } from "vitest";
import { debounce } from "../src/debounce.js";

describe("debounce", () => {
  it("викликає функцію лише після паузи", () => {
    vi.useFakeTimers();
    const callback = vi.fn();
    const delayed = debounce(callback, 250);
    delayed();
    delayed();
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(249);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
