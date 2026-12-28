# Лабораторна робота №20. Безпека, CSP, навігація й фінальна версія

Предметна область – меню кав'ярні. Фінальна версія зібрана Vite, опублікована на GitHub Pages і захищена від виводу небезпечних даних.

Опублікований сайт: [https://olha-shutylieva.github.io/web-coffee/](https://olha-shutylieva.github.io/web-coffee/)

## Аналіз безпеки

Джерела зовнішніх даних, функції перевірки й місця виводу зібрані в [docs/security.md](security.md). Текст ставиться через `textContent` або створення елементів. Підсвітка пошуку будує `mark` і текстові вузли в `src/highlight.ts`.

Пошук у `src/`, HTML-сторінках і `partials/` не знаходить `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function` і рядків у `setTimeout`. Ці імена лишаються лише в тестах jsdom і в правилі ESLint.

`no-restricted-syntax` забороняє присвоєння `innerHTML`/`outerHTML` і виклики `insertAdjacentHTML`, `write`, `writeln`. Для `tests/**` правило вимкнено окремим блоком із коментарем. `npm run lint` завершується без помилок і попереджень.

## Безпечні адреси

`toSafeUrl` лежить у `src/safe-url.ts`. Дозволені лише `http:` і `https:`. Відносні адреси повертаються без змін. `javascript:`, `data:` і некоректні рядки дають `null`.

`assignSafeHref` ставить `href` лише для безпечної адреси, інакше знімає атрибут. `assignSafeSrc` і `toSafeSrcset` так само фільтрують зображення. Ці функції використані в картці, деталях і пагінації.

Тести в `tests/safe-url.test.ts` відхиляють `javascript:` у різному регістрі, з пробілом після двокрапки й на початку рядка, `data:` і некоректні адреси. Абсолютна `https://…` і відносні `details.html?id=c1` та `/web-coffee/images/c1-640.webp` приймаються.

## Політика безпеки вмісту

Плагін `csp-plugin.ts` працює лише під час `vite build` (`apply: "build"`). Для кожної зібраної сторінки він рахує SHA-256 вбудованих скриптів і додає `<meta http-equiv="Content-Security-Policy">`.

Політика:

```text
default-src 'none';
script-src 'self' <хеші>;
style-src 'self';
img-src 'self' data:;
font-src 'self';
connect-src 'self' http://localhost:3000 http://127.0.0.1:3000;
media-src 'self';
object-src 'none';
base-uri 'self';
form-action 'self'
```

`'unsafe-inline'` і `'unsafe-eval'` у `script-src` немає. `data:` в `img-src` потрібен для іконки пошуку `data:image/svg+xml` у CSS. `frame-ancestors` у meta браузер ігнорує, тому директиву не додано: інакше консоль писала б помилку на кожній сторінці.

`hashInlineScripts` і `buildPolicy` покриті `tests/node/csp.test.ts`: хеш рядка `alert(1)`, сторінка без вбудованих скриптів, кожна обов'язкова директива.

`tsconfig.node.json` перевіряє `vite.config.ts`, `csp-plugin.ts` та інші конфігураційні файли. `npm run typecheck` ганяє обидві конфігурації.

На `npm run preview` і на опублікованому сайті каталог, деталі, about, адміністратор і 404 відкриваються без порушень CSP під час звичайної роботи. Впроваджений через консоль `<img src=x onerror="…">` не виконується: `script-src` блокує обробник події. Консоль пише, що виконання inline event handler порушує CSP.

![Каталог після заблокованого innerHTML](lab-20/published-csp-probe.png)

Lighthouse 13.9.1, аудит Ensure CSP is effective against XSS attacks, два зауваження:

1. **Consider adding `'unsafe-inline'` for backward compatibility.** Рішення: не додавати. Сучасні браузери ігнорують `'unsafe-inline'`, якщо є хеш, але старі тоді виконали б будь-який вбудований скрипт. Хеші вже покривають тему й JSON-LD.
2. **CSP defined in a `<meta>` tag. Consider moving the CSP to an HTTP header.** Рішення: лишити meta. GitHub Pages не дає задати заголовки відповіді. Meta застосовується після початку розбору HTML, тож це слабше за заголовок, але для статичного хостингу це доступний варіант.

## Навігація і 404

`vite.config.ts` задає `base: "/web-coffee/"`. `404.html` входить у `build.rolldownOptions.input`. Сторінка має заголовок «Сторінку не знайдено», пояснення, посилання «До каталогу» і загальні стилі. `<base href="/web-coffee/">` тримає відносні шляхи, коли GitHub Pages віддає `404.html` для вкладеної адреси.

Перевірки на опублікованому сайті:

| Перевірка | Результат |
| --- | --- |
| Каталог `/web-coffee/` | 6 карток, зображення й стилі на місці |
| Пагінація й пряма адреса `?page=2` | друга сторінка з капучино, лате та іншими позиціями |
| Пряме посилання `details.html?id=c3` і оновлення | заголовок «Капучино», фото, порції, відгуки |
| `about.html` і `admin.html` | сторінки відкриваються зі спільною шапкою |
| `/web-coffee/missing-page` | HTTP 404, своя сторінка, стилі, посилання на каталог |
| `/web-coffee/menu/drinks/missing` | HTTP 404, стилі й шрифти з `/web-coffee/`, кнопка веде на каталог |

![Опублікований каталог](lab-20/published-catalog.png)

![Друга сторінка каталогу](lab-20/published-page2.png)

![Пряме посилання на деталі](lab-20/published-details.png)

![404 з одним рівнем вкладеності](lab-20/published-404-one.png)

![404 з трьома рівнями вкладеності](lab-20/published-404-three.png)

Єдине попередження каталогу: preload `images/c8-480.webp` не використано одразу, бо перша картка після сортування за назвою – американо, не тірамісу. На CSP це не впливає.

## Фінальна версія

Опублікований сайт зберігає можливості лабораторних №1–19: каталог, деталі, форми, вибране, тему, адмінку, доступність і збирання Vite. На Pages каталог читає макетні дані.

Локально проходять `npm test` (17 файлів, 133 тести), `npm run lint`, `npm run format:check`, `npm run typecheck` і `npm run build`. `npm audit`: `found 0 vulnerabilities`.

Останній успішний запуск публікації: [Deploy на `main`](https://github.com/Olha-Shutylieva/web-coffee/actions/runs/52201016256), коміт `de94de2`. Гілка `lab-20` сама не деплоїться: середовище `github-pages` дозволяє лише `lab-19` і `main`, а права admin для зміни цього списку немає.

Lighthouse 13.9.1, Mobile, опублікована версія, три запуски:

| Сторінка | Запуск 1 | Запуск 2 | Запуск 3 | Медіана P | A | BP | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- |
| каталог | 81 | 98 | 87 | 87 | 100 | 100 | 100 |
| деталі | 100 | 98 | 100 | 100 | 100 | 100 | 100 |
| адміністратор | 81 | 100 | 94 | 94 | 100 | 100 | 100 |

Порівняння з лабораторною №17 (тоді медіана каталогу 98, деталі 95, адміністратор 95):

- Каталог: медіана Performance 87 замість 98. LCP став коротшим: 1,7–1,8 с проти ≈ 2,4 с. Оцінку тягне TBT: 760 мс, 120 мс і 480 мс. Другий запуск дав 98, тож регресії мережі чи розмітки немає. CLS лишився 0.
- Деталі: медіана 100, вище за 95 у №17. LCP 1,0–1,3 с.
- Адміністратор: медіана 94 проти 95. Різниця в межах шуму TBT: 780 мс, 10 мс і 300 мс. CLS 0,003.

Accessibility, Best Practices і SEO на трьох сторінках – 100.

Звіти: `docs/lab-20/published-catalog-*.report.html`, `published-details-*.report.html`, `published-admin-*.report.html`.

Відомі обмеження фінальної версії:

- На GitHub Pages каталог читає макетні дані, бо json-server доступний лише локально.
- Запис адміністратора на опублікованому сайті не зберігається на сервері.
- CSP задано метатегом, не HTTP-заголовком.
- `connect-src` дозволяє `localhost:3000`, щоб локальний preview міг звертатися до json-server.
- Середовище GitHub Pages не пускає деплой з гілки `lab-20`; фінальна версія опублікована з `main`.

## Експерименти

### 1. Назва позиції з розміткою

Через json-server виконано `PATCH` позиції `c1`: назву змінено на `<img src=x onerror="alert(1)">`. На каталозі й деталях користувач бачить цей рядок як текст. `createCard` і `details.ts` пишуть назву через `textContent`, тож браузер не створює елемент `img` і не викликає `onerror`.

![Каталог із назвою-розміткою як текстом](lab-20/exp1-catalog.png)

![Деталі з назвою-розміткою як текстом](lab-20/exp1-details.png)

Після експерименту назву повернуто на «Еспресо».

### 2. Тимчасовий `innerHTML` у картці

У `createCard` `textContent` назви тимчасово замінено на `innerHTML`, правило ESLint вимкнено коментарем. У режимі розробки CSP немає: браузер створює `img`, `src=x` не завантажується, спрацьовує `onerror`, з'являється `alert(1)`. На картці лишається зламане зображення замість назви.

![Каталог у dev після innerHTML](lab-20/exp2-dev.png)

У зібраній версії той самий `innerHTML` створює `img`, але CSP блокує `onerror`. `alert` не з'являється. Назва все одно зіпсована: замість тексту видно зламане фото.

![Каталог у preview після innerHTML](lab-20/exp2-preview.png)

Різниця: без CSP обробник виконується; з хешованим `script-src` виконання блокується. `textContent` потрібен в обох режимах, бо CSP не відновлює зіпсовану розмітку.

Код картки повернуто до `textContent`.

### 3. Зміна символу у вбудованому скрипті теми

Після збирання в `dist/index.html` змінено один символ скрипта теми. `npm run preview` відкриває каталог. Браузер порівнює SHA-256 тіла скрипта з хешем у meta CSP і блокує виконання. Модуль оболонки все одно читає збережену тему, тому темна тема на знімку лишається. Зникає саме раннє застосування до першого малювання: можливе миготіння світлої теми.

![Каталог після зміни символу в скрипті теми](lab-20/exp3-theme-hash.png)

`dist/` після перевірки зібрано знову.

### 4. Адреса `javascript:alert(1)`

У `createCard` тимчасово передано `javascript:alert(1)` в `assignSafeHref`. `toSafeUrl` повертає `null`, `href` знімається. У розмітці лишається `<a class="card__title-link">Tiramisu</a>` без адреси. Клік не виконує скрипт і не відкриває деталі.

![Назви карток без переходу після javascript:](lab-20/exp4-javascript-url.png)

Виклик повернуто до `buildDetailsUrl`.

### 5. Базова адреса й вкладені 404

На опублікованому сайті відкрито `/web-coffee/missing-page` і `/web-coffee/menu/drinks/missing`.

З явною базою `/web-coffee/` обидві адреси показують стилізовану 404. Network для трьох рівнів: документ 404, далі `GET /web-coffee/assets/shell-….css` і скрипти зі статусом 200. Запис: [network-404-explicit-base.txt](lab-20/network-404-explicit-base.txt).

![Три рівні з явною базою](lab-20/exp5-explicit-three.png)

Потім тимчасово зібрано сайт із `base: './'` без `<base>` на 404 і опубліковано. Один рівень `/web-coffee/missing-page` ще виглядав правильно: браузер вважає `missing-page` ім'ям файлу й бере ресурси з `/web-coffee/`. Три рівні зламалися: CSS, JS, шрифти й логотип пішли на `/web-coffee/menu/drinks/…` і дали 404. Сторінка лишилася без стилів, кнопка «До каталогу» вела на `/web-coffee/menu/drinks/index.html`. Запис: [network-404-relative-base.txt](lab-20/network-404-relative-base.txt).

![Три рівні з base './'](lab-20/exp5-relative-three.png)

Після експерименту знову опубліковано `base: "/web-coffee/"` і `<base href="/web-coffee/">`.

### 6. `fetch('https://example.com')`

У консолі опублікованого каталогу виконано `fetch('https://example.com')`. Запит не пішов. Консоль:

```text
Connecting to 'https://example.com/' violates the following Content Security Policy directive: "connect-src 'self' http://localhost:3000 http://127.0.0.1:3000". The action has been blocked.
Fetch API cannot load https://example.com/. Refused to connect because it violates the document's Content Security Policy.
```

Проміс завершився `TypeError: Failed to fetch`. `connect-src` дозволяє лише своє походження і локальний json-server, тому чужий хост заблоковано до мережевого запиту. Повний текст: [exp6-fetch-console.txt](lab-20/exp6-fetch-console.txt).

## Захист

Презентація: [docs/lab-20/defense.pptx](lab-20/defense.pptx).

Сценарій демонстрації:

1. Відкрити опублікований каталог, фільтр «Кава», пошук, сторінку 2.
2. Відкрити деталі капучино прямим посиланням і оновити сторінку.
3. Перемкнути тему, додати позицію у вибране, відкрити другу вкладку.
4. Відкрити неіснуючу адресу з трьома рівнями вкладеності й повернутися до каталогу.
5. Локально запустити `npm run api` і `npm run dev`, відкрити адміністратора, форму редагування, зберегти зміну.
6. Показати в коді `toSafeUrl`, `createCard`, `csp-plugin.ts` і `404.html`.
