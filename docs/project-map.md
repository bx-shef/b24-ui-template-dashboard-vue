# Карта проекта Dashboard Vue

Последняя сверка — 2026-12-15.

Dashboard Vue — клиентский шаблон на Vue, Vite и Битрикс24 UI для отчёта о выручке, входящих, клиентов и настроек команды. Демо сохраняет изменения в браузере. [Открыть демо](https://dashboard-vue.templates.bx-shef.by/) · [Исходный шаблон Nuxt UI](https://github.com/nuxt-ui-templates/dashboard-vue/tree/abfe4e74024a8c539d82fd1b17bfe63048aa53ac)

## Запуск и проверка

Используйте Node.js 24. Для запуска обязательных переменных окружения нет.

```sh
npm ci
npm run dev
```

1. На главной выберите «По неделям» и убедитесь, что поле группировки показывает выбранный период.
2. В разделе «Клиенты» измените порядок по столбцу «Эл. почта» и выберите строку. Значок сортировки и флажок должны отразить изменения.
3. Во «Входящих» откройте письмо и введите тестовый ответ. Проверьте текст в поле черновика.
4. Через «Оформление» переключите тему. Проверьте, что текущий пункт меню выделен и читается.

Повторите на 390 и 1440 CSS px в обеих темах. Перед PR выполните `npm run lint`, `npm run typecheck` и `npm run build`. Готовую сборку можно открыть через `npm run preview`. При публикации раздавайте `dist/` со ссылками Vue Router через возврат `index.html` для клиентских маршрутов. [Тест Chromium](../tests/browser.cjs) · [CI](../.github/workflows/verify.yml)

## Структура

| Часть | Где искать |
| --- | --- |
| Отчёт, входящие, клиенты и настройки | [Страницы Vue](../src/pages/) |
| Компоненты и состояние в браузере | [Компоненты](../src/components/) · [Композаблы](../src/composables/) |
| Сборка и зависимости | [Конфигурация Vite](../vite.config.ts) · [Lockfile](../package-lock.json) |

## Версии и выкладка

- `@bxshefby/b24ui-nuxt` — 2.20.0. `@bxshefby/icons-json` — 0.7.0. Обе версии сверены с lockfile.
- B24 UI собирает демо из ревизии Dashboard Vue, закреплённой в `docs/content/templates.yml`. Сверьте `sourceSha` на стенде с `revision` в каталоге. Поле `runId` ведёт к сборке. [Публичный манифест](https://dashboard-vue.templates.bx-shef.by/template-build.json) · [Каталог](https://github.com/bx-shef/b24-ui/blob/main/docs/content/templates.yml) · [Порядок выкладки](https://github.com/bx-shef/b24-ui/blob/main/deploy/templates/README.md)
- Правки шаблона идут в `main` через PR. Для публикации изменений демо B24 UI закрепляет ревизию отдельным PR. [Правила Dashboard Vue](../AGENTS.md)

## Открытые задачи

- [Нижние отступы и кнопки оверлеев](https://github.com/bx-shef/b24-ui-template-dashboard-vue/issues/15).
- [Поведение активной навигации и согласованность поверхностей](https://github.com/bx-shef/b24-ui-template-dashboard-vue/issues/16).
- [Приёмка шаблонов BX-SHEF](https://github.com/bx-shef/b24-ui/issues/226).
