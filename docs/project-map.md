# Карта проекта Dashboard Vue

Последняя сверка — 2026-12-28.

## Основной сценарий

Dashboard Vue — клиентский шаблон на Vue, Vite и Битрикс24 UI для отчёта о выручке, входящих, клиентов и настроек команды. Демо сохраняет изменения в браузере. [Открыть демо](https://dashboard-vue.templates.bx-shef.by/) · [Исходный шаблон Nuxt UI](https://github.com/nuxt-ui-templates/dashboard-vue/tree/abfe4e74024a8c539d82fd1b17bfe63048aa53ac)

1. На главной выберите «По неделям» и убедитесь, что поле группировки показывает выбранный период.
2. В разделе «Клиенты» измените порядок по столбцу «Эл. почта» и выберите строку. Значок сортировки и флажок должны отразить изменения.
3. Во «Входящих» откройте письмо и введите тестовый ответ. Проверьте текст в поле черновика.
4. Через «Оформление» переключите тему. Проверьте, что текущий пункт меню выделен и читается.

[Публичное демо](https://dashboard-vue.templates.bx-shef.by/) · [Браузерная проверка](../tests/browser.cjs)

## Архитектура и зависимости

Vue 3 и Vite. [Маршруты](../src/pages/) и [компоненты](../src/components/) отвечают за интерфейс. [Состояние и обработчики](../src/composables/). [Статические файлы](../public/).

Используются `@bxshefby/b24ui-nuxt@3.2.0` и `@bxshefby/icons-json@0.7.2`. [Команды и зависимости](../package.json) · [Зафиксированные версии](../package-lock.json)

## Запуск и проверка

Потребуются Node.js 24 и npm. Для основного сценария не нужны внешние ключи.

В корне проекта выполните `npm ci`, затем `npm run dev`. Откройте адрес из терминала. Повторите основной сценарий при ширине 390 и 1440 px в обеих темах, проверьте фокус при работе с клавиатурой.

Остановите сервер разработки. Перед PR выполните проверки по порядку.

```sh
npm run lint
npm run typecheck
npm run build
npm run test
```

Для просмотра сборки используйте `npm run preview`. Настройка браузера и запуск тестов описаны в [CI](../.github/workflows/verify.yml).

## Работа с репозиторием и выкладка

Создайте ветку от актуальной `main`. Следуйте [правилам проекта](../AGENTS.md), приложите результаты проверки к PR. После ревью и успешного CI изменения попадают в `main`.

[Template images](https://github.com/bx-shef/b24-ui/actions/workflows/template-images.yml) собирает демо из `main` по [каталогу](https://github.com/bx-shef/b24-ui/blob/main/docs/content/templates.yml). Сборка заменяет [локальную заготовку](../template-build.json). В [манифесте стенда](https://dashboard-vue.templates.bx-shef.by/template-build.json) сравните `sourceSha` с [последним коммитом](https://github.com/bx-shef/b24-ui-template-dashboard-vue/commits/main/). Поле `runId` указывает на запуск сборки в b24-ui. При расхождении проверьте [порядок выкладки](https://github.com/bx-shef/b24-ui/blob/main/deploy/templates/README.md). Обновлять SHA вручную не требуется.

## Открытые задачи

[Текущие задачи шаблона](https://github.com/bx-shef/b24-ui-template-dashboard-vue/issues?q=is%3Aissue+is%3Aopen) · [Открытые задачи библиотеки](https://github.com/bx-shef/b24-ui/issues?q=is%3Aissue+is%3Aopen)
