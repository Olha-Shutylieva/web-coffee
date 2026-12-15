# Лабораторна робота №12. TypeScript на межі з DOM

Предметна область – меню кав'ярні. Поведінка сайту лишається такою, як після лабораторної №10. На TypeScript переведені модулі, які читають DOM, форми й адресний рядок. У `src/` не залишилося файлів `.js`.

## Мета

Зробити видимими три невизначеності межі програми: елемента може не бути, його тип невідомий, а дані з форми й адреси – це рядки. Перевірка під час виконання водночас звужує тип.

## checkJs перед переведенням

Параметр увімкнено лише на час вимірювання: `npx tsc --checkJs --noEmit --pretty false` (TypeScript 7.0.2). Після зняття діагностики перевірку JavaScript знову вимкнено, і міграція пішла файл за файлом.

Компілятор повідомив 173 помилки:

| Код | Кількість |
| --- | --- |
| TS7006 | 146 |
| TS2339 | 11 |
| TS18047 | 9 |
| TS2345 | 4 |
| TS2322 | 2 |
| TS7053 | 1 |

Типові повідомлення:

```
src/actions.js(3,36): error TS7006: Parameter 'event' implicitly has an 'any' type.
src/card.js(11,34): error TS7006: Parameter 'template' implicitly has an 'any' type.
src/file-drop.js(6,21): error TS18047: 'status' is possibly 'null'.
src/file-drop.js(9,24): error TS2339: Property 'files' does not exist on type 'Element'.
src/messages.js(46,38): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ valueMissing: ... }'.
```

Майже всі діагностики – TS7006. Параметр без анотації отримує неявний `any`, а з `any` компілятор не заходить у тіло функції. Тому справжні невідповідності типів усередині обробників лишаються невидимими, доки параметри не отримають типи. Решта кодів – це те, що видно й без типів параметрів: значення за замовчуванням `{}`, `null` після `querySelector` і рядок як індекс об'єкта з відомими ключами.

## Межа DOM

`requireElement` тепер приймає селектор, конструктор очікуваного елемента і необов'язковий `root`. `instanceof` покриває і відсутній елемент, і елемент іншого типу. Повідомлення містить селектор: `Не знайдено елемент .card__price потрібного типу`. Узагальнений `querySelector<T>()`, `closest<T>()` і твердження `as` для елементів не використовуються.

У розмітці каталогу список – це `.catalog__list` (`HTMLUListElement`), форма фільтрів – `#catalog-filters`, шаблон – `#card-template`. Корінь шаблона – `<article class="card">`, тож `createCard` повертає `HTMLElement`, а пункт списку `.catalog__item` як і раніше створює `renderCatalog`. Так зберігається підсітка карток. Шаблон клонується через `document.importNode`, ціна пишеться у `value` елемента `<data>`, дата – у `dateTime` елемента `<time>`, зображення – в `alt` і `src`. Числа й логічні значення в `dataset` перетворюються через `String`.

Дії картки – масив `CARD_ACTIONS` (`favorite`, `toggle-description`), тип-об'єднання, `isCardAction` і вичерпний `switch` з `never`. Обробник кліку отримує список окремим параметром. `event.target` звужується через `instanceof Element`, кнопка – через `instanceof HTMLButtonElement`.

## Межа форми й адреси

`readText` повертає рядок лише коли `FormData.get` дав рядок, інакше `""`. `readFilterState` приймає `FormData`. Невідомі категорія й сортування замінюються на `DEFAULT_STATE`. Чіп «Снеки» лишається значенням фільтра: його немає серед `Category`, але він є в `CATEGORY_FILTERS`, зібраному з `CATEGORIES` плюс `"all"` і `"snacks"`. Підроблене `juice` дає каталог усіх категорій, а не порожній список.

`formDataToItem` повертає `{ ok: true, item }` або `{ ok: false, field }`. Порожній об'єм стає `null`, знятий прапорець – `false`, пробіли в назві згортаються. Якщо категорія не входить до `CATEGORIES`, біля списку з'являється «Значення не входить до моделі меню».

Поля форми збирає `getFields`. `minLength` читається лише після перевірки, що поле не є `HTMLSelectElement`. Правила валідації лежать у `Map`: `getRules` викликає `Map.get` і для невідомого імені повертає порожній масив. Ідентифікатор сторінок деталей і редагування має тип `string | null` і передається в `lookupItem`. Гілка «не знайдено» не бачить `result.item`.

## Завершення міграції

З `tsconfig.json` вилучено `allowJs` і `checkJs`. Додано `noEmitOnError: true`. Каталог `js/` видалено і зібрано командою `npm run build`. У `src/` 29 модулів `.ts`, і збірка створює рівно 29 файлів `.js`. `npm run typecheck` завершується без помилок. У модулях немає `any`, тверджень `as` крім `as const`, знака `!` після виразу і коментарів `@ts-ignore` / `@ts-expect-error`.

`src/file-drop.ts` лишається сценарієм без `import` і `export`, бо сторінки підключають `js/file-drop.js` звичайним тегом `script`.

## Перевірки

`src/checks.ts` містив 30 викликів `console.assert`. Команда `npm run checks` надрукувала:

```
checks: ok
```

Рядків `Assertion failed` не було. Перевірено `isCategory`, `isCategoryFilter` і `isSortKey` для коректного значення, значення в іншому регістрі й порожнього рядка; `isCardAction(undefined)`; `readFilterState` для `FormData` з категорією `juice` і сортуванням `price`, для порожнього `FormData` і для чипа «Снеки»; `parseOptionalNumber` для `""`, рядка з пробілів, `"ні"` і `"80"`; `formDataToItem` для десерту з назвою `  Капучино   великий  ` (`title` стає `Капучино великий`, `volume` – `null`, `inStock` – `false`) і для категорії `juice` (`ok: false`, `field: "category"`).

Перед цим звітом `src/checks.ts`, `js/checks.js` і `js/checks.js.map` видалено. Сценарій `checks` у `package.json` лишився.

## Сайт

Сторінки відкрито з локального сервера. Консоль під час звичайної роботи помилок не містила.

Головна сторінка показала 13 карток і текст «Знайдено 13 позицій». Запит «капучино» лишив одну картку, підсвітив «Капучино» і оновив лічильник до «Знайдено 1 позицію». Чіп «Снеки» дав адресу `?category=snacks`, текст «У категорії «Снеки» немає позицій.» і «Знайдено 0 позицій». «Скинути фільтри» повернув 13 карток. Закладка змінила лічильник на «У вибраному 1 позиція», кнопка опису розкрила текст картки. Перемикач категорії зі значенням `juice` показав усі 13 позицій.

Порожня форма додавання показала зведення з 6 помилками. Коректний десерт зі згорнутими пробілами в назві дав попередній перегляд із `volume: null` і `inStock: false`. Пункт `juice`, доданий у список категорій, дав текст «Значення не входить до моделі меню» біля поля і сховав попередній перегляд.

`details.html?id=c3` показує «Капучино», опис і форму відгуку. Порожній відгук перелічує три помилки; після пошти, оцінки й згоди з'являється «Дякуємо, відгук прийнято.». `?id=missing` дає заголовок «Позицію не знайдено» і ховає відгук. `admin-edit.html?id=c3` заповнює форму й після збереження показує попередній перегляд із тим самим `id`, зображенням і трьома порціями. `?id=missing` ховає форму. На сторінці адміністрування статистика починається з «Кількість 13».

У шаблоні картки елемент `<data class="card__price">` тимчасово замінено на `<span class="card__price">`. Повторне створення картки завершилось винятком:

```
Не знайдено елемент .card__price потрібного типу
```

Зміну розмітки не збережено.

## Експерименти

Кожна зміна була тимчасовою і не ввійшла в коміт. Команда – `npx tsc --noEmit --pretty false`.

1. З `handleCatalogClick` прибрано перевірку `instanceof Element` для `event.target`.

```
src/actions.ts(16,18): error TS18047: 'event.target' is possibly 'null'.
src/actions.ts(16,31): error TS2339: Property 'closest' does not exist on type 'EventTarget'.
```

Ціль події – це `EventTarget | null`. Метод `closest` є в `Element`, тож без звуження звернення до нього не компілюється.

2. `document.importNode(template.content, true)` замінено на `template.content.cloneNode(true)`.

```
src/card.ts(19,53): error TS2740: Type 'Node' is missing the following properties from type 'ParentNode': childElementCount, children, firstElementChild, lastElementChild, and 6 more.
```

`cloneNode` оголошено в `Node` і повертає `Node`. `requireElement` шукає елемент у `ParentNode`, а в `Node` немає `querySelector`. `importNode` зберігає тип фрагмента.

3. Поле пошуку отримано як `document.querySelector('#search')`, і в нього записано `value`.

```
src/main.ts(26,1): error TS18047: 'search' is possibly 'null'.
src/main.ts(26,8): error TS2339: Property 'value' does not exist on type 'Element'.
```

Селектор за ідентифікатором не повідомляє компілятору ні про наявність елемента, ні про те, що це поле введення.

4. У `runAction` передано `button.dataset.action` без `isCardAction`.

```
src/actions.ts(31,13): error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type '"favorite" | "toggle-description"'.
```

Атрибут – довільний рядок або відсутнє значення. Функція дії приймає лише два літерали.

5. У поле `price` об'єкта моделі записано `data.get('price')` без перетворення.

```
src/form-data.ts(43,7): error TS2322: Type 'FormDataEntryValue | null' is not assignable to type 'number'.
  Type 'null' is not assignable to type 'number'.
```

`FormData.get` може повернути рядок, файл або `null`. Жоден із цих варіантів не є числом ціни.

6. З `runAction` видалено гілку `case "toggle-description"`.

```
src/actions.ts(53,13): error TS2322: Type '"toggle-description"' is not assignable to type 'never'.
```

Після решти гілок у `default` мав лишитися порожній тип. Пропущена дія туди потрапляє, і присвоєння змінній типу `never` це зупиняє.

7. У `isCategory` виклик `CATEGORIES.some(...)` замінено на `CATEGORIES.includes(value)`.

```
src/guards.ts(5,30): error TS2345: Argument of type 'string' is not assignable to parameter of type '"coffee" | "dessert" | "seasonal" | "tea"'.
```

Масив `as const` – кортеж літералів, і `includes` приймає лише ці літерали. Перевіряти довільний рядок можна через `some` і `===`.

8. Отримання правил через `Map` замінено на `itemFieldRules[field.name]`.

```
src/form-validation.ts(56,22): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ title: Validator[]; description: Validator[]; addedAt: ...; volume: ...; }'.
  No index signature with a parameter of type 'string' was found on type '{ title: Validator[]; ... }'.
```

В об'єкта конкретні ключі, а `field.name` – довільний рядок. `Map.get` для такого ключа чесно повертає `undefined`.

9. `readText(data, 'sort')` замінено на `String(data.get('sort'))`. Компілятор не повідомив жодної помилки: `String` приймає будь-яке значення, зокрема `null` і `File`. Якщо поля `sort` у формі немає, `FormData.get` повертає `null`, а `String(null)` дає рядок `"null"`. Це не ключ сортування, тож `isSortKey` відхиляє його і в стан потрапляє `DEFAULT_STATE.sort`, тобто `"title-asc"`. Без перевірки переліку в стан потрапив би рядок `"null"`, і компілятор цього не побачив би.

## Висновок

Після міграції типи діють і на межі програми. Елемент, подія, поле форми й параметр адреси перевіряються перед тим, як потрапити в модель. Невідоме значення фільтра замінюється станом за замовчуванням, а розбір позиції повертає успіх або назву поля. Помилка типу тепер зупиняє збірку, бо `noEmitOnError` не записує JavaScript, доки її не виправлено.
