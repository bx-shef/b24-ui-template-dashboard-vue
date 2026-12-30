[Карта проекта](docs/project-map.md)

# Dashboard Vue · Bitrix24 UI

[![Поддерживается деплой в Битрикс24 Вайбкод](https://img.shields.io/badge/%D0%91%D0%B8%D1%82%D1%80%D0%B8%D0%BA%D1%8124-%D0%92%D0%B0%D0%B9%D0%B1%D0%BA%D0%BE%D0%B4-147D93)](docs/VIBECODE.md#github-actions)

«Контур мебели» — шаблон на Vue и Vite с Bitrix24 UI для разработчиков, которые создают рабочее место команды мебельной мастерской. В демо можно посмотреть выручку, разобрать письма и отфильтровать клиентов.

[![Dashboard Vue — готовый шаблон приложения](screenshots/readme-cover.webp)](https://dashboard-vue.templates.bx-shef.by/)

![Vue + Vite](https://img.shields.io/badge/Vue%20%2B%20Vite-TypeScript-4B3CD0) ![Node.js](https://img.shields.io/badge/Node.js-24-4B3CD0) [![MIT](https://img.shields.io/badge/license-MIT-4B3CD0)](LICENSE)

[Открыть демо](https://dashboard-vue.templates.bx-shef.by/) · [Мобильный экран](screenshots/mobile.png) · [Архитектура, MCP, Skills и промпт для адаптации](AGENTS.md) · [Исходный шаблон](https://github.com/nuxt-ui-templates/dashboard-vue/tree/abfe4e74024a8c539d82fd1b17bfe63048aa53ac)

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

## Источники и другие примеры

[Исходный шаблон](https://github.com/nuxt-ui-templates/dashboard-vue/tree/abfe4e74024a8c539d82fd1b17bfe63048aa53ac) · [Исходный шаблон](https://github.com/bitrix24/templates-dashboard-vue/tree/bf67397f0b9e33cfcba1d3670c0c9ba3f0e1f18b)

[Классная комната](https://starter.templates.bx-shef.by/) · [Дело и слово](https://starter-vue.templates.bx-shef.by/) · [Лавка заказов](https://dashboard.templates.bx-shef.by/) · [Смена](https://docs.templates.bx-shef.by/) · [Форма дерева](https://landing.templates.bx-shef.by/) · [Маршрут](https://saas.templates.bx-shef.by/) · [Стол сервиса](https://chat.templates.bx-shef.by/) · [Методическая](https://chat-vue.templates.bx-shef.by/) · [Бригада](https://calendar.templates.bx-shef.by/) · [Практика](https://editor.templates.bx-shef.by/)

[UI](https://b24-ui.bx-shef.by/) · [JS SDK](https://b24-js-sdk.bx-shef.by/) · [Icons](https://b24-icons.bx-shef.by/)

## Сборка и статистика

Меню «О шаблоне» ведёт в каталог и к запуску GitHub Actions, собравшему образ. В самостоятельной копии значения берутся из `template-build.json`. В каталоге staging CI формирует этот файл перед сборкой.

Публичные идентификаторы счётчиков задаются переменными GitHub Actions `TEMPLATES_GA4_ID` и `TEMPLATES_METRIKA_ID`. В локальной копии им соответствуют поля `ga4` и `metrika` в `template-build.json`. Пустые значения отключают интеграции. Посетитель может включить сбор событий и отозвать согласие в меню «О шаблоне». Счётчики получают тип маршрута, название действия, идентификатор шаблона и SHA сборки. Поля форм, текст документов, параметры URL и идентификаторы диалогов исключены.

## Развёртывание

### Битрикс24 Вайбкод

1. [Настройте доступ к серверу](docs/VIBECODE.md#github-actions) один раз.
2. В GitHub откройте **Actions → Вайбкод → Run workflow** и выберите `main`.
3. После успешного запуска откройте приложение в кабинете Вайбкода.
