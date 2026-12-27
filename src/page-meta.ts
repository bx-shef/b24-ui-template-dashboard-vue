const pages = new Map([
  ['/', { title: 'Заказы мебельной мастерской', description: 'Следите за выручкой мастерской, отвечайте на обращения и ведите список клиентов.' }],
  ['/customers', { title: 'Клиенты', description: 'Найдите клиента мебельной мастерской по адресу электронной почты и проверьте статус подписки.' }],
  ['/inbox', { title: 'Входящие', description: 'Читайте письма клиентов мебельной мастерской и отвечайте на обращения в демонстрационном почтовом ящике.' }],
  ['/settings', { title: 'Профиль', description: 'Измените имя, фотографию и контактные данные в профиле сотрудника.' }],
  ['/settings/members', { title: 'Сотрудники', description: 'Посмотрите состав команды мебельной мастерской и настройте роли сотрудников.' }],
  ['/settings/notifications', { title: 'Уведомления', description: 'Выберите события и способы получения уведомлений для своей учётной записи.' }],
  ['/settings/security', { title: 'Безопасность', description: 'Посмотрите, как устроены смена пароля и сброс демонстрационных данных.' }],
])

export function pageMeta(path: string) {
  const key = path.toLowerCase().replace(/\/$/, '') || '/'
  const page = pages.get(key)
  return {
    title: (page?.title ?? 'Страница не найдена') + ' · Контур мебели',
    description: page?.description ?? 'Проверьте адрес или вернитесь на главную.',
    url: 'https://dashboard-vue.templates.bx-shef.by' + (page ? key : '/')
  }
}

export const routes = [...pages.keys()]
