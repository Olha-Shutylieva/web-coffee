import { describe, expect, it } from "vitest";
import { buildTransitionName } from "../src/motion.js";

describe("ім'я переходу фото", () => {
  it.each([
    { id: "c1", expected: "item-photo-c1" },
    { id: "1f3a", expected: "item-photo-1f3a" },
    { id: "кава з молоком", expected: "item-photo-item" },
    { id: "latte 2", expected: "item-photo-latte-2" },
  ])("будує ім'я для $id", ({ id, expected }) => {
    expect(buildTransitionName(id)).toBe(expected);
  });

  it("не починає ім'я з цифри після очищення", () => {
    expect(/^[0-9]/.test(buildTransitionName("1f3a"))).toBe(false);
  });
});
