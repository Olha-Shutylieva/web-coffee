/**
 * @vitest-environment node
 */
import { describe, expect, it } from "vitest";
import { includePartials, markCurrentPage, renderPage } from "../../html-partials";

const header = `
<nav>
  <a class="site-nav__link" href="index.html">Меню</a>
  <a class="site-nav__link" href="about.html">Про кав'ярню</a>
</nav>
`;

describe("підстановка фрагментів", () => {
  it("підставляє фрагмент замість директиви", () => {
    const html = includePartials("<!-- include: site-header.html --><main></main>", (name) => {
      expect(name).toBe("site-header.html");
      return "<header>Шапка</header>";
    });
    expect(html).toBe("<header>Шапка</header><main></main>");
  });

  it("зупиняється, якщо фрагмент відсутній", () => {
    expect(() =>
      includePartials("<!-- include: missing.html -->", () => {
        throw new Error("Не знайдено фрагмент missing.html");
      }),
    ).toThrow("Не знайдено фрагмент missing.html");
  });

  it("лишає сторінку без директив без змін", () => {
    expect(includePartials("<main>Текст</main>", () => "фрагмент")).toBe("<main>Текст</main>");
  });

  it("відхиляє ім'я зі шляхом", () => {
    expect(() => includePartials("<!-- include: ../secret.html -->", () => "")).toThrow(
      "лише ім'я файлу без шляху",
    );
  });
});

describe("позначення поточної сторінки", () => {
  it("позначає лише поточне посилання навігації", () => {
    const html = markCurrentPage(header, "/about.html");
    expect(html).toContain('href="about.html" aria-current="page"');
    expect(html).not.toContain('href="index.html" aria-current="page"');
  });

  it("для деталей позначає пункт меню", () => {
    const html = renderPage("<!-- include: site-header.html -->", "details.html", () => header);
    expect(html).toContain('href="index.html" aria-current="page"');
  });
});
