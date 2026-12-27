import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import type { Mail, Member, User } from '../types'

const names = [
  'Елена Морозова',
  'Ирина Левина',
  'Павел Серов',
  'Анна Карпова',
  'Борис Волков',
  'Алла Лазарева',
  'Олег Петров',
  'Вера Соколова',
  'Юрий Павлов',
  'Антон Кузнецов',
  'Лидия Смирнова',
  'Мария Макарова',
]
const cities = ['Минск', 'Гродно', 'Витебск', 'Брест']
const seed: User[] = names.map((name, index) => ({
  id: index + 1,
  name,
  email: `client${index + 1}@example.com`,
  location: cities[index % cities.length]!,
  avatar: { alt: name },
  status: index % 3 === 0 ? 'unsubscribed' : 'subscribed',
}))
export const customers = useStorage<User[]>('dashboard-vue:clients', seed)
const subjects = [
  'Уточнение размеров кухни',
  'Согласование образца фасада',
  'Доставка комплекта ручек',
  'Эскиз встроенного шкафа',
  'Дата выезда замерщика',
]
const bodies = [
  'Добрый день! После укладки плитки изменилась ширина ниши. Пришлите, пожалуйста, новый чертёж для согласования.',
  'Получили образцы дуба и ясеня. Выбираем ясень. Можете добавить решение в спецификацию?',
  'Комплект ручек готов к отгрузке. Подтвердите адрес и время доставки.',
  'В эскизе шкафа просим перенести секцию для одежды направо. Когда сможете показать следующую версию?',
  'Подойдёт ли среда после 15:00 для повторного замера? Домофон работает.',
]
export const mails = useStorage<Mail[]>(
  'dashboard-vue:inbox',
  subjects.map((subject, index) => ({
    id: index + 1,
    subject,
    body: bodies[index]!,
    unread: index > 0,
    from: seed[index]!,
    date: new Date(Date.now() - index * 43200000).toISOString(),
  })),
)
export const unreadMails = computed(() => mails.value.filter(mail => mail.unread))
export const members = useStorage<Member[]>(
  'dashboard-vue:members',
  names.slice(0, 5).map((name, index) => ({
    name,
    username: `specialist${index + 1}@example.com`,
    role: index ? 'member' : 'owner',
    avatar: { alt: name },
  })),
)
export const notifications = subjects.map((body, index) => ({
  id: index + 1,
  unread: index > 0,
  sender: seed[index]!,
  body,
  date: new Date(Date.now() - index * 3600000).toISOString(),
}))
export const replies = useStorage<Record<number, string[]>>(
  'dashboard-vue:replies',
  {},
)
export const drafts = useStorage<Record<number, string>>(
  'dashboard-vue:drafts',
  {},
)
export const profileData = useStorage('dashboard-vue:profile', {
  name: 'Мария Соколова',
  email: 'maria@example.com',
  username: 'maria',
  bio: '',
  avatar: '',
})
