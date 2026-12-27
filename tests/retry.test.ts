import { describe, expect, it } from "vitest";
import { HttpError, NetworkError } from "../src/errors.js";
import { backoffDelay, isRetryable, retry } from "../src/retry.js";

describe("повтор запитів", () => {
  it("повторює мережеві помилки і відповіді 503", () => {
    expect(isRetryable(new NetworkError())).toBe(true);
    expect(isRetryable(new HttpError(503, "/items"))).toBe(true);
    expect(isRetryable(new HttpError(404, "/items"))).toBe(false);
  });

  it("рахує затримку з фіксованим випадковим множником", () => {
    expect(backoffDelay(1, 500, () => 0)).toBe(250);
  });

  it("повертає результат після невдалої першої спроби", async () => {
    let attempts = 0;
    const result = await retry(
      () => {
        attempts += 1;
        if (attempts === 1) {
          return Promise.reject(new HttpError(503, "/items"));
        }
        return Promise.resolve("ok");
      },
      { attempts: 3, baseDelayMs: 1, random: () => 0 },
    );
    expect(result).toBe("ok");
    expect(attempts).toBe(2);
  });
});
