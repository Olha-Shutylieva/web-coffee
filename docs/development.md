# Розробка й запуск

## Вимоги

- Node.js 22
- npm
- сучасний браузер

Перевірка середовища:

```bash
node -v
npm -v
```

## Встановлення

```bash
git clone https://github.com/Olha-Shutylieva/web-coffee.git
cd web-coffee
npm install
npm run api:reset
```

`api/db.json` створюється з `api/db.seed.json`. Файл робочої бази в git не комітиться.

## Локальний запуск

Потрібні два процеси.

Перший термінал:

```bash
npm run api
```

json-server слухає `http://localhost:3000/`. Список позицій: `http://localhost:3000/items`. Відгуки: `http://localhost:3000/reviews`.

Другий термінал:

```bash
npm run dev
```

Сайт: `http://localhost:5173/web-coffee/`.

На localhost каталог сам обирає API. Якщо json-server не запущений, каталог покаже помилку завантаження й кнопку повтору.

Скидання даних:

```bash
npm run api:reset
```

Після скидання перезапустіть `npm run api`, якщо json-server тримав стару копію в пам'яті.

## Зібрана версія

```bash
npm run build
npm run preview
```

`npm run build` спочатку перевіряє типи обох конфігурацій TypeScript, потім збирає `dist/`. У збірку входять `index.html`, `details.html`, `about.html`, `admin.html`, `admin-edit.html` і `404.html`.

`base` у `vite.config.ts` дорівнює `/web-coffee/`, бо сайт публікується в каталозі репозиторію на GitHub Pages.

Під час preview каталог на localhost знову звертається до json-server, тому `npm run api` має працювати. CSP додається лише в зібраних HTML.

## Перевірки якості

```bash
npm run lint
npm run format:check
npm test
npm run coverage
npm run typecheck
npm run build
```

`npm run lint` завершується з помилкою навіть через попередження. `no-restricted-syntax` забороняє `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` і `document.writeln`. Для `tests/**` правило вимкнено окремим блоком.

`npm run format` переписує файли. `npm run format:check` лише перевіряє.

## Джерело даних

`readDataSource` у `src/config.ts`:

- `?source=api` — json-server;
- `?source=mock` — макетні дані;
- localhost або `127.0.0.1` без параметра — API;
- інший хост без параметра — макет.

Макет уміє імітувати затримку й випадкові збої через `delay` і `failureRate`.

## Основні модулі

| Модуль                                   | Роль                                      |
| ---------------------------------------- | ----------------------------------------- |
| `src/main.ts`                            | запуск каталогу                           |
| `src/catalog-page.ts`                    | фільтри, адреса, завантаження й повтор    |
| `src/card.ts`                            | картка позиції                            |
| `src/details-page.ts`                    | сторінка позиції                          |
| `src/admin-page.ts`                      | таблиця й статистика                      |
| `src/create-form.ts`, `src/edit-form.ts` | створення й редагування                   |
| `src/http-service.ts`                    | запити до json-server                     |
| `src/mock-service.ts`                    | макетний сервіс                           |
| `src/parse.ts`, `src/guards.ts`          | перевірка зовнішніх даних                 |
| `src/validators.ts`                      | правила форм                              |
| `src/storage.ts`                         | вибране й тема                            |
| `src/safe-url.ts`                        | безпечні `href`, `src` і `srcset`         |
| `html-partials.ts`                       | підстановка шапки, підвалу й скрипта теми |
| `csp-plugin.ts`                          | метатег CSP під час `vite build`          |

Поля моделі описані в [model.md](model.md). Перевірки безпеки — в [security.md](security.md).

## Публікація

Гілка `main` збирається workflow `.github/workflows/deploy.yml`: `npm ci`, lint, format check, тести, build і публікація `dist/` на GitHub Pages.

Опублікований сайт: [https://olha-shutylieva.github.io/web-coffee/](https://olha-shutylieva.github.io/web-coffee/).

Після змін на `main` дочекайтеся успішного запуску Deploy і відкрийте каталог, пряме посилання на деталі та неіснуючу вкладену адресу.
