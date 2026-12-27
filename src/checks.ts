import { buildTransitionName } from "./motion.js";

function assertEqual(actual: string, expected: string, label: string): void {
  if (actual !== expected) {
    throw new Error(`${label}: очікували «${expected}», отримали «${actual}»`);
  }
}

function assertTrue(value: boolean, label: string): void {
  if (!value) {
    throw new Error(label);
  }
}

assertEqual(buildTransitionName("c1"), "item-photo-c1", "c1");
assertEqual(buildTransitionName("1f3a"), "item-photo-1f3a", "1f3a");
assertEqual(buildTransitionName("кава з молоком"), "item-photo-item", "рядок без латиниці після очищення");
assertEqual(buildTransitionName("latte 2"), "item-photo-latte-2", "рядок із пробілом");
assertTrue(!/^[0-9]/.test(buildTransitionName("1f3a")), "ім'я переходу не починається з цифри");

console.log("checks passed");
