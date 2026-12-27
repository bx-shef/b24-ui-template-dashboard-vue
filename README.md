# Dashboard Vue · Битрикс24 UI

«Контур мебели» — шаблон на Vue и Vite с Битрикс24 UI для разработчиков, которые создают рабочее место команды мебельной мастерской. В демо можно посмотреть выручку, разобрать письма и отфильтровать клиентов.

[![Dashboard Vue — готовый шаблон приложения](screenshots/readme-cover.webp)](https://dashboard-vue.templates.bx-shef.by/)

![Vue + Vite](https://img.shields.io/badge/Vue%20%2B%20Vite-TypeScript-4B3CD0) ![Node.js](https://img.shields.io/badge/Node.js-24-4B3CD0) [![MIT](https://img.shields.io/badge/license-MIT-4B3CD0)](LICENSE)

[Открыть демо](https://dashboard-vue.templates.bx-shef.by/) · [Мобильный экран](screenshots/mobile.png) · [Архитектура, MCP, Skills и промпт для адаптации](AGENTS.md) · [Исходный шаблон](https://github.com/nuxt-ui-templates/dashboard-vue/tree/abfe4e74024a8c539d82fd1b17bfe63048aa53ac) · [Карта проекта](docs/project-map.md)

```sh
git clone --branch main https://github.com/bx-shef/b24-ui-template-dashboard-vue.git
cd b24-ui-template-dashboard-vue
npm ci
npm run dev
```

Для запуска шаблона обязательных переменных окружения нет. 

Следите за выручкой мастерской, отвечайте на обращения и ведите список клиентов.

[Открыть демо](https://dashboard-vue.templates.bx-shef.by/) · [Возможность Битрикс24: Задачи и проекты](https://www.bitrix24.ru/features/tasks/)

## Что попробовать

На главной измените даты и период отчёта. Четыре показателя, график выручки и последние продажи обновятся. В боковой панели открываются поиск, списки обращений и клиентов и четыре страницы настроек.

В разделе «Входящие» откройте письмо и отправьте собственный ответ. На странице клиентов добавьте контакт, отфильтруйте список по электронной почте, выберите столбцы или удалите записи. В разделе команды пригласите сотрудника и измените роль. Демо сохраняет данные на устройстве. Реальная отправка писем и синхронизация с CRM требуют подключения Битрикс24.

## Запуск

Node.js 24, Vue и Vite, компоненты Bitrix24 UI. Для демо не нужны токены, портал или персональные данные.

```sh
npm ci
npm run dev
```

Проверка перед публикацией:

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

Для прямых ссылок на клиентские маршруты настройте возврат index.html.

## Предпросмотр

![Заказы мебельной мастерской](screenshots/desktop.png)

[Мобильный экран](screenshots/mobile.png) · [Описание для поисковых ассистентов](https://dashboard-vue.templates.bx-shef.by/llms.txt)

## Деплой в Битрикс24 Вайбкод

Для шаблона `dashboard-vue` используйте профиль `catalog`. Добавьте его в корневой `vibecode.json`, сохранив другие профили, и закоммитьте файл. GitHub Action читает конфигурацию из HEAD.

```json
{
  "catalog": {
    "runtime": "static",
    "directory": "dist",
    "healthPath": "/"
  }
}
```

На Linux с Node.js 24 выполните `npm ci` и `npm run build`. В корень архива попадает содержимое `dist`. Профиль static не требует команды запуска.

[Скопируйте workflow из Starter](https://github.com/bx-shef/b24-ui-template-starter/blob/343b5c5d4dae949ec00beeef75dd35ca901beb8b/docs/VIBECODE.md#пример-workflow-для-каталога). Сначала проверьте упаковку с выключенным `deploy`. Для отправки в приватное приложение Galaxy укажите VIBE_SERVER_ID и передайте VIBE_API_KEY и полный VIBE_ENV_JSON только защищённому шагу публикации. При обновлении укажите версию снимка в `base`.

После публикации проверьте `/`. Откройте `/inbox` напрямую и обновите страницу. Должен открыться экран «Входящие». Настройте возврат index.html для маршрутов SPA.

[Быстрый старт](https://vibecode.bitrix24.tech/docs/quickstart) · [Deploy API](https://vibecode.bitrix24.tech/docs/infra/deploy/deploy) · [Секреты приложения](https://vibecode.bitrix24.tech/docs/applications/app-secrets)

## Источники и другие примеры

[Исходный шаблон](https://github.com/nuxt-ui-templates/dashboard-vue/tree/abfe4e74024a8c539d82fd1b17bfe63048aa53ac) · [Исходный шаблон](https://github.com/bitrix24/templates-dashboard-vue/tree/bf67397f0b9e33cfcba1d3670c0c9ba3f0e1f18b)

[Классная комната](https://starter.templates.bx-shef.by/) · [Дело и слово](https://starter-vue.templates.bx-shef.by/) · [Лавка заказов](https://dashboard.templates.bx-shef.by/) · [Смена](https://docs.templates.bx-shef.by/) · [Форма дерева](https://landing.templates.bx-shef.by/) · [Маршрут](https://saas.templates.bx-shef.by/) · [Стол сервиса](https://chat.templates.bx-shef.by/) · [Методическая](https://chat-vue.templates.bx-shef.by/) · [Бригада](https://calendar.templates.bx-shef.by/) · [Практика](https://editor.templates.bx-shef.by/)

[UI](https://b24-ui.bx-shef.by/) · [JS SDK](https://b24-js-sdk.bx-shef.by/) · [Icons](https://b24-icons.bx-shef.by/)

## Сборка и статистика

Меню «О шаблоне» ведёт в каталог и к запуску GitHub Actions, собравшему образ. В самостоятельной копии значения берутся из `template-build.json`. В каталоге staging CI формирует этот файл перед сборкой.

Публичные идентификаторы счётчиков задаются переменными GitHub Actions `TEMPLATES_GA4_ID` и `TEMPLATES_METRIKA_ID`. В локальной копии им соответствуют поля `ga4` и `metrika` в `template-build.json`. Пустые значения отключают интеграции. Посетитель может включить сбор событий и отозвать согласие в меню «О шаблоне». Счётчики получают тип маршрута, название действия, идентификатор шаблона и SHA сборки. Поля форм, текст документов, параметры URL и идентификаторы диалогов исключены.
