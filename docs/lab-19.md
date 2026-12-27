# Лабораторна робота №19. Збереження стану, Vite і тести

Предметна область – меню кав'ярні. Збереження додано для вибраного й теми. Сторінки збирає Vite, спільні фрагменти підставляються під час збирання.

## Збереження

Модуль `src/storage.ts` розбирає й серіалізує дані чистими функціями. Читання й запис приймають об'єкт сховища і ловлять винятки. Ключі: `web-coffee:favorites:v1` і `web-coffee:theme:v1`. Пошкоджений JSON, `[1,2]`, невідома тема й застарілі значення замінюються порожнім списком або `"system"` без запису в консоль.

Вибране відновлюється на каталозі й деталях. Лічильник одразу показує збережену кількість. Зміна в одній вкладці оновлює інші через подію `storage`. Якщо запис не вдався, у `#storage-status` з `role="status"` з'являється текст «Не вдалося зберегти зміни в браузері.»

Перемикач теми – група з трьох перемикачів у шапці: «Як у системі», «Світла», «Темна». Вибір застосовується одразу й зберігається. Вбудований скрипт у `<head>` ставить `data-theme` до першого малювання. У сховищі немає каталогу, фільтрів і секретів.

## Шаблонізація і збирання

Шапка, підвал і скрипт теми лежать у `partials/`. Сторінки містять лише `<!-- include: … -->`. `html-partials.ts` підставляє фрагменти й ставить `aria-current="page"` на поточне посилання. Директива приймає ім'я файлу без шляху. Відсутній фрагмент зупиняє збирання повідомленням `Не знайдено фрагмент missing-header.html`.

`vite.config.ts` задає `base: "/web-coffee/"` і перелічує сторінки в `build.rolldownOptions.input`. Статичні файли лежать у `public/`. Каталог `js/` з репозиторію прибрано. `npx tsc --version` показує 7.1.2, `npx tsc6 --version` – 6.0.3.

Локальна перевірка зібраного сайту: `npm run preview` на `http://localhost:4174/web-coffee/`. Каталог показує 6 карток, зображення завантажуються, вибране й темна тема переживають перезавантаження. На GitHub Pages зараз увімкнено джерело «Deploy from a branch» (`lab-19`, `/`), тому опублікована адреса віддає вихідні HTML з директивами include і скриптом `/src/main.ts`. Зображення за шляхом `/images/…` дають 404. Обліковий запис `OlhenShu` має право push, але не admin, тож перемкнути джерело Pages на GitHub Actions з цього середовища не вдалося. Після зміни джерела на GitHub Actions workflow `.github/workflows/deploy.yml` збере й опублікує `dist/`.

## Якість коду

ESLint 10 у форматі flat config: `defineConfig`, `strictTypeChecked`, `projectService`, `eslint-config-prettier`. `npm run lint` і `npm run format:check` проходять. Два точкові вимкнення в `src/item-diff.ts`:

- `no-meaningless-void-operator` – `void editableFieldsCoverNewItem` тримає перевірку, що `EDITABLE_FIELDS` покриває всі поля `NewItem`.
- `no-unnecessary-type-parameters` – параметр `K` зберігає відповідність ключа і типу значення під час копіювання поля в патч.

## Тести й покриття

`npm test`: 15 файлів, 105 тестів, без попереджень. `it.each` використано в `collection`, `validators`, `storage`, `parse`, `paginate`, `guards`, `theme`, `motion`.

Покриття рядків модулів обробки даних, збереження й клієнта API – 94,4 %:

```
File             | % Lines | Uncovered Line #s
filters.ts       |    91.3 | 54-55
http-service.ts  |   96.77 | 61,83
paginate.ts      |     100 | 5-7
parse.ts         |   87.87 | 21,56,71,99
retry.ts         |   94.11 | 13
storage.ts       |      95 | 28,97
validators.ts    |   90.32 | 23,34,41
All files        |    94.4 |
```

`collection.ts`, `debounce.ts` і `guards.ts` у текстовому звіті приховані, бо мають 100 % рядків. Поріг `lines: 80` у `vitest.config.ts` виконується.

W3C Nu HTML Checker для зібраних сторінок завершився з кодом 0. Лишилися інформаційні повідомлення про слеш у порожніх елементах.

Lighthouse 13, Mobile, локальний preview:

| Сторінка | Performance | Accessibility | Best Practices | SEO | CLS |
| --- | --- | --- | --- | --- | --- |
| каталог, запуск 1 | 81 | 100 | 100 | 100 | 0 |
| каталог, запуск 2 | 99 | 100 | 100 | 100 | 0,002 |
| каталог, запуск 3 | 90 | 100 | 100 | 100 | 0,002 |
| деталі | 99 | 100 | 100 | 100 | 0,004 |
| адміністратор | 100 | 100 | 100 | 100 | 0,007 |

Медіана каталогу – 90. Розкид дає TBT: 740 мс, 20 мс і 320 мс. Accessibility, Best Practices і SEO лишилися 100. Опубліковану версію з `dist/` перевірити не вдалося, доки джерело Pages не перемкнуть на GitHub Actions.

## Експерименти

### 1. `JSON.parse`, `fetch` без `await` і `==`

У `parseFavorites` тимчасово додано `JSON.parse(text).title`, `fetch("/tmp")` і порівняння `==`.

`npm run typecheck`:

```
src/storage.ts(22,29): error TS2345: Argument of type 'string | null' is not assignable to parameter of type 'string'.
  Type 'null' is not assignable to type 'string'.
```

`npm run lint`:

```
src/storage.ts
  22:9   error  Unsafe assignment of an `any` value                          @typescript-eslint/no-unsafe-assignment
  22:35  error  Unsafe member access .title on an `any` value                @typescript-eslint/no-unsafe-member-access
  23:3   error  Promises must be awaited, …                                 @typescript-eslint/no-floating-promises
```

Перевірка типів зупинилася на `null`. Лінтер із типами додатково показав `any` від `JSON.parse` і пропущений `await`. Порівняння `==` у цьому наборі правил не з’явилося.

### 2. Пошкоджене вибране

У DevTools ключ `web-coffee:favorites:v1` змінено на `{broken` і на `[1,2]`. Після перезавантаження лічильник показував «У вибраному 0 позицій», у консолі помилок не було: `parseFavorites` відкидає невалідний JSON і масив чисел.

Після тимчасового прибирання перевірок `[1,2]` дало «У вибраному 2 позиції». Без валідації збережені дані потрапляють у лічильник як є.

### 3. Дві вкладки

Каталог відкрито у двох вкладках. Зміна вибраного в одній оновила лічильник і `aria-pressed` в іншій. Подія `storage` виникає в інших документах того самого походження. Вкладка, що записала значення, подію не отримує: браузер вважає, що вона вже знає новий стан.

### 4. Приватне вікно і заборонене сховище

Ізольований контекст Playwright використано як аналог приватного вікна: каталог відкрився, зображення завантажилися, вибране збереглося після перезавантаження в межах цього контексту.

Коли доступ до `localStorage` кидав `SecurityError`, каталог так само показав 6 карток. Вибране змінювалося на поточній сторінці через запасне сховище в пам’яті, після перезавантаження лічильник знову був 0. Каталог від сховища не залежить.

### 5. Збирання без `base`

Після тимчасового прибирання `base` preview відкривав `/web-coffee/`, а HTML посилався на `/assets/index-BnnQEgki.js` і CSS. У Network ці запити отримали 404. Карток не було, тло лишилося прозорим: скрипти й стилі не завантажилися, бо GitHub Pages і preview чекають префікс `/web-coffee/`.

### 6. Зображення поза `public/`

Каталог `public/images` перенесено в `images/` у корені, проєкт зібрано. `dist/images/logo.svg` не з’явився. Картки запитували `/web-coffee/images/c1-480.webp`. Preview відповів 200 і тілом `index.html`, бо файлу не було, а `naturalWidth` лишився 0. Vite копіює в `dist/` лише вміст `public/`. Шляхи, які будує код, мають вести на файли з `public/`.

### 7. Помилка типу в репозиторії

У `parseFavorites` додано `const brokenType: number = "lab-19"` і надіслано гілку. Workflow `Deploy` зупинився на кроці `npm run lint`:

```
src/storage.ts
  22:9  error  'brokenType' is assigned a value but never used  @typescript-eslint/no-unused-vars
```

Кроки `format:check`, `test`, `build` і `deploy` не запускалися. Опублікована адреса не змінилася: як і до експерименту, вона віддавала вміст гілки `lab-19`, а не новий артефакт. Помилку після перевірки прибрано.

### 8. Зламана `calculateStats`

Ділення тимчасово змінено на `length + 1`. Vitest показав різницю об’єктів:

```
AssertionError: expected { count: 3, average: 53.75, …(3) } to deeply equal { count: 3, …(4) }
-   "average": 71.66666666666667,
+   "average": 53.75,
```

Очікуване середнє 215 / 3, отримане 215 / 4. Вивід одразу вказує на формулу середнього в `calculateStats`.

### 9. Вміст `dist/`

У `dist/assets` 12 файлів JavaScript:

| Файл | Байти | gzip |
| --- | --- | --- |
| `about-DAeNgFTb.js` | 44 | 64 |
| `notice-B8t_8MeM.js` | 400 | 294 |
| `admin-DcJnO42c.js` | 982 | 603 |
| `create-form-MREf1y7x.js` | 1674 | 856 |
| `details-CDCHh-mJ.js` | 2304 | 1163 |
| `card-KG1jpFXB.js` | 2356 | 1184 |
| `file-drop-CKGocIBN.js` | 3587 | 1581 |
| `adminEdit-CU8WUhfk.js` | 4308 | 1805 |
| `shell-XecpGdJw.js` | 6364 | 2499 |
| `index-DO4aYvQp.js` | 9527 | 3416 |
| `details-CfpE9OwX.js` | 10458 | 3238 |
| `create-service-Dk-6YeFF.js` | 25713 | 8777 |

Разом 67 717 байт проти 150 498 байт вихідних `.ts` у `src/`. Хеш в імені змінюється разом із вмістом, тому браузер може довго кешувати файл і взяти новий після наступного збирання.

### 10. Фрагменти в корені й у `dist/`

У кореневому `index.html` лишилися `<!-- include: theme-script.html -->`, `<!-- include: site-header.html -->` і `<!-- include: site-footer.html -->`. У `dist/index.html` директив немає, шапка й підвал уже вставлені, посилання «Меню» має `aria-current="page"`. Каталогу `partials/` у `dist/` немає.

Під час `npm run dev` текст посилання в `site-header.html` змінено на «Про кав'ярню (експеримент)». Оновилися каталог, деталі, about, admin і admin-edit без перезапуску сервера. Після заміни директиви на `missing-header.html` збирач зупинився: `Error: Не знайдено фрагмент missing-header.html`.

## Антипатерн

В окремій гілці `lab-19-fetch-header` директиву шапки замінено на `<div id="header"></div>` і скрипт `fetch` + `innerHTML`. Фрагмент скопійовано в `public/site-header.html`. Гілку не злито.

З увімкненим JavaScript Network показав додатковий запит `GET /web-coffee/site-header.html` → 200. З вимкненим JavaScript у розмітці лишився порожній `#header`: немає навігації, перемикача теми й лічильника. Зібрана версія з фрагментами без JavaScript уже містить `.site-header`, навігацію й перемикач теми.

Lighthouse каталогу з fetch: Performance 94, Accessibility 100, Best Practices 100, SEO 100, CLS 0,001. У зібраній версії CLS 0–0,002. Для статичного сайту шапку варто підставляти під час збирання: розмітка є в першій відповіді, окремий запит і зсув макета не потрібні, сторінка лишається корисною без JavaScript.
