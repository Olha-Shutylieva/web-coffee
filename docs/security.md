# Безпека даних кав'ярні

Зовнішні дані не потрапляють у HTML як розмітка. Текст пишеться через `textContent` або створення елементів. Адреси з даних проходять `toSafeUrl`.

## Джерела даних ззовні

| Джерело | Що приходить | Модуль | Функція-перевірка | Місця виводу |
| --- | --- | --- | --- | --- |
| API json-server `http://localhost:3000/` | список і одна позиція меню, відгуки | `src/http-service.ts`, `src/parse.ts` | `isItem`, `isReview`, `parseList`, `parseOne`, `parsePageResponse` | картки каталогу, деталі, статистика адміністратора, форма редагування |
| Макетні дані, коли хост не localhost | той самий тип записів без мережі | `src/mock-service.ts`, `src/data.ts`, `src/parse.ts` | `isItem`, `isReview` | каталог і деталі на GitHub Pages |
| Адреса сторінки | `id`, `page`, `query`, `category`, `sort`, `source`, `notice` | `src/catalog-query.ts`, `src/details.ts`, `src/config.ts`, `src/notice.ts` | `parseCatalogQuery`, `readItemId`, `readDataSource` | фільтри, пагінація, заголовок деталей, повідомлення після збереження |
| `localStorage` | `web-coffee:favorites:v1`, `web-coffee:theme:v1` | `src/storage.ts` | `parseFavorites`, `parseTheme` | лічильник вибраного, `aria-pressed` карток, перемикач теми |
| Форми каталогу, створення, редагування й відгуку | рядки полів і файл зображення | `src/form-data.ts`, `src/validators.ts`, `src/form-validation.ts` | `readFormValues`, `validateItem`, `validateReview` | повідомлення біля полів, підсумок помилок, попередній перегляд |

Каталог, фільтри й секрети в сховище не записуються.

## Місця виводу

| Місце | Дані | Безпечний спосіб |
| --- | --- | --- |
| Назва, опис, ціна, категорія й дата на картці | поля `Item` | `textContent`; підсвітка пошуку створює `mark` і текстові вузли в `src/highlight.ts` |
| Посилання назви картки на деталі | `item.id` | `buildDetailsUrl` і `toSafeUrl` у `assignSafeHref` |
| `src` і `srcset` фото картки та деталей | `item.id` | шляхи з `src/images.ts`, далі `toSafeUrl` / `toSafeSrcset` |
| Заголовок, опис, характеристики, порції, відгуки | `Item`, `Review` | `document.createElement` і `textContent` у `src/details.ts` |
| JSON-LD позиції | `Item` | `JSON.stringify` і `textContent` скрипта `application/ld+json` |
| Пагінація | номер сторінки з поточного запиту | `assignSafeHref` |
| Повідомлення форм і сховища | текст валідації або помилки запису | `textContent` |
| Лічильник вибраного й тема | перевірені значення зі сховища | `textContent`, `dataset`, `aria-pressed` |

`javascript:`, `data:` і адреси з іншою схемою `toSafeUrl` відкидає. Тоді в посиланні знімається `href`, тож браузер не створює перехід.

## Політика вмісту

Під час `vite build` плагін `csp-plugin.ts` додає `<meta http-equiv="Content-Security-Policy">`. `script-src` містить `'self'` і SHA-256 вбудованих скриптів. `'unsafe-inline'` і `'unsafe-eval'` немає. `img-src` дозволяє `'self'` і `data:`, бо іконка пошуку задана як `data:image/svg+xml` у CSS.

GitHub Pages не дає задати HTTP-заголовки, тому `frame-ancestors` у meta браузер ігнорує. Директиву в політику не включено, щоб не писати помилку в консоль на кожній сторінці.
