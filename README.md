# Контур мебели · Заказы мебельной мастерской

Следите за замерами, утверждением эскиза и монтажом мебели. Фильтруйте заказы по названию и периоду.

[Открыть демо](https://dashboard-vue.templates.bx-shef.by/) · [Возможность Битрикс24: Задачи и проекты](https://www.bitrix24.ru/features/tasks/)

## Что попробовать

Выберите стадию «Производство», откройте заказ и посмотрите следующий шаг и плановую дату. Из карточки можно перейти в календарь мастерской.

Отберите заказы по слову «кухня» и проверьте стадию. Переключите сортировку по сумме в BYN или откройте раздел клиентов.

Откройте `/mock-first`, выберите период в панели инструментов и поменяйте порядок сумм. На телефоне откройте «Меню разделов», чтобы перейти к клиентам.

Разделы доступны по прямым адресам `/inbox`, `/customers` и `/settings`. Прочитайте обращение, добавьте тестового клиента или измените уведомления. Изменения хранятся в памяти текущей вкладки.

Четыре показателя и график стоимости заказов пересчитываются при смене периода и поиске по названию.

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
