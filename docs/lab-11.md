# Лабораторна робота №11. Поступова міграція на TypeScript

Предметна область – меню кав'ярні. Поведінка сайту лишається такою, як після лабораторної №10. На TypeScript переведені модулі, які не читають DOM: типи моделі, дані, форматування, обробка колекції, відкладений виклик і власні правила валідації. Модулі сторінок і далі JavaScript; їх перевірить лабораторна №12.

## Мета

Увімкнути компілятор так, щоб проєкт збирався після кожного кроку. Словник моделі стає типами, і компілятор сам показує, де код розійшовся з цим словником.

## Налаштування

TypeScript 7.0.2 встановлений як залежність розробки (`npm install --save-dev typescript`). Версія зафіксована в `package.json` і `package-lock.json`. У `package.json` є `"private": true`, `"type": "module"` і сценарії `build` (`tsc`), `watch` (`tsc --watch`), `typecheck` (`tsc --noEmit`), `checks` (`tsc && node js/checks.js`).

`tsconfig.json`:

| Параметр | Навіщо він у цьому проєкті |
| --- | --- |
| `target: es2025` | У `js/` лишається сучасний JavaScript, без переписування в старий синтаксис |
| `lib: es2025, dom, dom.iterable` | Компілятор знає і методи мови 2025 року, і `document`, і перебір DOM-колекцій |
| `module: esnext` | `import` і `export` не перетворюються: браузер завантажує ті самі ES-модулі |
| `moduleResolution: bundler` | Шлях імпорту з розширенням `.js` резолвиться у сусідній `.ts` |
| `rootDir: src` | Усе, що компілюється, лежить в `src/`, і дерево результату повторює цю теку |
| `outDir: js` | Результат потрапляє туди, звідки сторінки вже підключають скрипти |
| `strict` | Увімкнений повний суворий набір: немає неявного `any`, суворіші `null` і функції |
| `noUncheckedIndexedAccess` | Елемент масиву за індексом може бути відсутнім, тож це треба обробити в коді |
| `erasableSyntaxOnly` | Дозволені лише конструкції, які стираються під час компіляції. Переліки `enum` сюди не входять |
| `verbatimModuleSyntax` | Імпорт типу пишеться як `import type` і зникає з JavaScript, не чіпаючи шляхи модулів |
| `sourceMap` | Поруч із кожним файлом у `js/` лежить `.js.map`, і DevTools показує рядок у `.ts` |
| `allowJs` | Поки міграція не закінчена, компілятор приймає `.js` у `src/` і копіює їх у `js/` |
| `checkJs: false` | JavaScript-файли ще не перевіряються. Перевірка з'явиться разом із перекладом модуля |
| `include: ["src"]` | У програму входить лише `src/`. Каталог `js/` є результатом і сам себе не компілює |

Вихідний код перенесено командою `git mv`. `git log --follow -- src/data.ts` показує історію файлу ще з часів `js/data.js`. HTML не змінювався: сторінки й далі підключають `js/main.js` з `type="module"`. Перед комітом, який змінює `src/`, виконано `npm run build`.

Карта `js/collection.js.map` вказує джерело `../src/collection.ts`.

## Модуль типів

Словник `docs/model.md` доповнено стовпцем «Тип TypeScript» в тому самому коміті, що й `src/types/`.

`CATEGORIES` – масив `as const`, тип `Category` виведений з нього. Одиниці порції так само: `SIZE_UNITS` і `SizeUnit`. Окремий інтерфейс `Portion` описує елемент `sizes`, а поле має тип `readonly Portion[]`. В `Item` ідентифікатор позначено `readonly`, відсутній об'єм – це `number | null`. `NewItem` – це `Omit<Item, "id">`, поля не скопійовані вручну.

`FilterState` тримає запит, категорію `Category | "all"` і ключ сортування, виведений з `SORT_KEYS`. `DEFAULT_STATE` експортується звідти. `src/filters.js` імпортує це значення і реекспортує його, тож `main.js` лишився зі своїм імпортом.

`ValidationContext` має `items`, `currentId`, `today` і `category: Category | ""`. Категорія потрібна правилу об'єму з лабораторної №10: форма передає значення списку, а порожній пункт – це `""`. `Validator` – функція `(value, context) => string`.

Чіп «Снеки» у фільтрі каталогу не входить до `Category`: у даних немає такої позиції. Підпис «Снеки» для порожньої категорії лишився у `formatCategory`, щоб текст «У категорії «Снеки» немає позицій.» не змінився.

## Переведені модулі

`src/data.ts` експортує `items: readonly Item[]`. Кожен літерал перевіряється на поля інтерфейсу. `findItem` лишився для сторінки редагування.

`format.ts` анотаціями покриває ціну, дату, кількість, наявність і адресу деталей. `pluralize` розбирає всі категорії `LDMLPluralRule`: `one`, `few` і `many` беруться з форм, решта (зокрема дробове `other`) дає `forms.other`. `categoryLabel` має гілку `never`: пропущена категорія не компілюється.

`collection.ts` приймає `readonly Item[]`. Копія для категорії «Усі» – це `[...items]`, сортування – `toSorted`. Об'єкт `COMPARATORS` перевірений через `satisfies Record<SortKey, Comparator<Item>>`, і `getComparator` не має запасного ключа. `countByCategory` починає з нулів для кожної категорії. `lookupItem` повертає `{ status: "found", item }` або `{ status: "not-found", id }`. `src/details-page.js` викликає її і передає в розмітку або позицію, або `null`.

`debounce` узагальнений за кортежем аргументів. Тип таймера – `ReturnType<typeof setTimeout>`.

`itemFieldRules` перевірений через `satisfies Partial<Record<keyof NewItem, readonly Validator[]>>`. Правила відгуку зібрані окремо: їхні ключі не є полями позиції.

У `src/**/*.ts` немає `any`, тверджень `as` крім `as const`, знака `!` після виразу і коментарів `@ts-ignore` / `@ts-expect-error`. `npm run typecheck` завершується без помилок.

## Перевірки

`src/checks.ts` містив 29 викликів `console.assert`. `main` лише викликала `checkCollection`, `checkFormat` і `checkValidators`. Команда `npm run checks` надрукувала:

```
checks: ok
```

Рядків `Assertion failed` не було. Перевірено пошук «  КАПУЧИНО » і «  капучино », незмінність вихідного масиву, статистику порожнього масиву (`average`, `min` і `max` дорівнюють `null`), нуль для категорії без позицій, `lookupItem` для `c3`, `missing` і `null`, `pluralize` для 1, 2, 5, 11, 21 і 1,5, підпис кожної категорії, дублікат назви з іншим регістром, виняток для `currentId: "c3"` і дату відносно `context.today` (`2026-11-25` проходить, `2026-11-26` – ні).

Перед цим звітом `src/checks.ts`, `js/checks.js` і `js/checks.js.map` видалено. Сценарій `checks` у `package.json` лишився.

## Експерименти

Кожна зміна була тимчасовою і не ввійшла в коміт. Команда – `node node_modules/typescript/lib/tsc.js --noEmit --pretty false` (TypeScript 7.0.2).

1. У першій позиції `category: "coffee"` замінено на `"cofee"`.

```
src/data.ts(10,5): error TS2820: Type '"cofee"' is not assignable to type '"coffee" | "dessert" | "seasonal" | "tea"'. Did you mean '"coffee"'?
```

Літерал об'єкта має відповідати `Category`. Компілятор бачить конкретне об'єднання і підказує найближче значення.

2. До тієї самої позиції додано поле `prise: 45`.

```
src/data.ts(12,5): error TS2561: Object literal may only specify known properties, but 'prise' does not exist in type 'Item'. Did you mean to write 'price'?
```

Зайве поле в літералі, який присвоюється `Item`, є помилкою. Схожа назва `price` названа прямо в повідомленні.

3. З `categoryLabel` прибрано гілку `case "tea"`.

```
src/format.ts(47,13): error TS2322: Type '"tea"' is not assignable to type 'never'.
```

Після решти гілок у `default` лишається тип, який мав би бути порожнім. `"tea"` туди потрапляє, бо для нього немає `case`. Присвоєння змінній типу `never` це й ловить.

4. До `CATEGORIES` додано `"snack"`.

```
src/collection.ts(102,3): error TS2741: Property 'snack' is missing in type '{ coffee: number; tea: number; dessert: number; seasonal: number; }' but required in type 'Record<"coffee" | "dessert" | "seasonal" | "snack" | "tea", number>'.
src/format.ts(49,13): error TS2322: Type '"snack"' is not assignable to type 'never'.
```

Нове значення саме розширило `Category`. `createEmptyCounts` більше не покриває `Record<Category, number>`, а `categoryLabel` не має гілки для `"snack"`, тож `never` теж ламається. Інші модулі змінювати не вимагалося: порівняння на кшталт `category === "dessert"` лишаються коректними і для ширшого об'єднання.

5. У `filterByCategory` вираз `[...items]` замінено на `items.sort(compareByTitle)`.

```
src/collection.ts(25,18): error TS2339: Property 'sort' does not exist on type 'readonly Item[]'.
```

Параметр має тип лише для читання. Метод `sort` змінив би вхідний масив, тому його в цьому типі немає. Копію дають `[...items]` і `toSorted`.

6. В інтерфейсі `Item` поле `price` перейменовано на `priceUah`. Поле `Portion.price` не чіпалось. Компілятор повідомив 18 помилок: 13 у `src/data.ts` (у кожному літералі лишилось `price`) і 5 у `src/collection.ts` (`a.price`, `b.price` і три звернення `item.price` у статистиці). Типове повідомлення:

```
src/data.ts(11,5): error TS2353: Object literal may only specify known properties, and 'price' does not exist in type 'Item'.
src/collection.ts(35,12): error TS2339: Property 'price' does not exist on type 'Item'.
```

Жодної помилки не було в `src/card.js` і `src/details.js`, хоча там є `item.price`, і в `src/form-data.js`, де об'єкт позиції збирається з ключем `price`. `checkJs` вимкнений, тож `.js` компілятор копіює, але не перевіряє. Перейменування поля безпечне лише після того, як ці модулі теж стануть `.ts`.

7. Ключ `addedAt` в `itemFieldRules` замінено на `addedAT`.

```
src/validators.ts(73,3): error TS2561: Object literal may only specify known properties, but 'addedAT' does not exist in type 'Partial<Record<"addedAt" | "category" | "description" | "image" | "imageAlt" | "inStock" | "price" | "sizes" | "sku" | "title" | "volume", readonly Validator[]>>'. Did you mean to write 'addedAt'?
```

`satisfies` звіряє ключі з `keyof NewItem`. Описка не стає правилом, яке ніколи не викличеться: збірка зупиняється і підказує справжню назву поля.

## Сайт

Після `npm run build` сторінки відкрито з локального сервера. Консоль головної сторінки помилок не містила. Каталог показав 13 карток і текст «Знайдено 13 позицій». Запит «капучино» лишив одну картку і текст «Знайдено 1 позицію», адреса отримала `query`. Для `?category=snacks` чіп увімкнений, карток немає, текст – «У категорії «Снеки» немає позицій.», лічильник – «Знайдено 0 позицій». `details.html?id=c3` показує «Капучино», три рядки порцій і форму відгуку. `?id=missing` дає заголовок «Позицію не знайдено» і ховає відгук. `admin-edit.html?id=c3` змінює заголовок вікна на «Редагування: Капучино – Кав'ярня», тобто позицію знайдено і форму заповнено.

## Висновок

Типи фіксують форму даних, а допустимі межі й далі живуть у атрибутах форми і в правилах валідації. Поступова міграція тримає сайт робочим: JavaScript-модулі сторінок компілюються поряд із уже переведеними. Вичерпні перевірки показують, що змінити, коли до моделі додається категорія. Чисті функції вже запускаються в Node.js, тож у лабораторній №19 їх можна покрити автоматичними тестами без браузера.
