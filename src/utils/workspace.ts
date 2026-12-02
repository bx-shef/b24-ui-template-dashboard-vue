import { inject, onMounted, provide, reactive, watch } from 'vue'

export interface Customer {
  id: number
  name: string
  email: string
  owner: string
  location: string
  status: string
  order?: string
}

export interface Thread {
  id: number
  from: string
  subject: string
  text: string
  time: string
  order?: string
  read: boolean
  flags: string[]
  draft: string
  replies: string[]
}

export const roles = ['Участник', 'Руководитель']
export const customerStatuses = ['Активный', 'Новый', 'Архивный']
export const teams = ['Контур мебели', 'Производственный цех', 'Выездная бригада']

function initialWorkspace() {
  const customers: Customer[] = [
    { id: 1, name: 'Мастерская «Линия»', email: 'linia@example.test', location: 'Минск', owner: 'Анна Смирнова', status: 'Активный', order: 'Шкаф в прихожую' },
    { id: 2, name: 'Студия «Дуб»', email: 'dub@example.test', location: 'Брест', owner: 'Виктор Орлов', status: 'Новый', order: 'Монтаж гардеробной' },
    { id: 3, name: 'Кабинет «Север»', email: 'sever@example.test', location: 'Минск', owner: 'Анна Смирнова', status: 'Активный' },
    { id: 4, name: 'Компания «Вектор»', email: 'vector@example.test', location: 'Гродно', owner: 'Виктор Орлов', status: 'Архивный' },
    { id: 5, name: 'Студия «Ритм»', email: 'ritm@example.test', location: 'Витебск', owner: 'Анна Смирнова', status: 'Новый' },
    { id: 6, name: 'Бюро «Орбита»', email: 'orbita@example.test', location: 'Могилёв', owner: 'Виктор Орлов', status: 'Активный' }
  ]
  const threads: Thread[] = [
    { id: 1, from: customers[0]!.name, subject: 'Размеры ниши', text: 'Ниша под шкаф готова. Можно согласовать замер на четверг?', order: 'Шкаф в прихожую', time: '09:40', read: false, flags: [], draft: '', replies: [] },
    { id: 2, from: customers[1]!.name, subject: 'Дата монтажа', text: 'Эскиз утверждён. Когда бригада сможет приступить к монтажу?', order: 'Монтаж гардеробной', time: '10:15', read: false, flags: [], draft: '', replies: [] }
  ]
  return {
    customers,
    threads,
    team: teams[0]!,
    members: [
      { id: 1, name: 'Анна Смирнова', email: 'anna@example.test', role: 'Участник' },
      { id: 2, name: 'Виктор Орлов', email: 'viktor@example.test', role: 'Участник' },
      { id: 3, name: 'Ирина Соколова', email: 'irina@example.test', role: 'Руководитель' }
    ],
    profile: {
      name: 'Анна Смирнова',
      email: 'anna@example.test',
      username: 'anna',
      position: 'Менеджер по работе с клиентами',
      signature: 'Анна, отдел заказов',
      avatar: ''
    },
    channels: [
      { label: 'Почта', description: 'Сводка по событиям на тестовый адрес.', enabled: true },
      { label: 'Рабочий стол', description: 'Показывать события в панели кабинета.', enabled: true },
      { label: 'Новые обращения', description: 'Письма от клиентов и ответы на запросы.', enabled: true },
      { label: 'Смена стадии сделки', description: 'Заказ принят в работу или передан на следующий этап.', enabled: true },
      { label: 'Отчёт по заказам', description: 'Сводка по завершённым заказам за неделю.', enabled: false }
    ],
    sessions: [
      { name: 'Рабочее место', current: true },
      { name: 'Демонстрационный планшет', current: false }
    ]
  }
}

export type Workspace = ReturnType<typeof initialWorkspace>

const storageKey = 'template:workspace:1'

const workspaceKey = Symbol('dashboard-workspace')

export function provideWorkspace() {
  const workspace = reactive(initialWorkspace())

  onMounted(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Workspace | null
      if (saved && Array.isArray(saved.customers) && Array.isArray(saved.threads) && saved.profile) {
        Object.assign(workspace, saved)
      }
    } catch {
      // The demo also works with browser storage disabled.
    }

    watch(
      workspace,
      () => {
        try {
          localStorage.setItem(storageKey, JSON.stringify(workspace))
        } catch {
          // Keep the current edits in memory if storage cannot be written.
        }
      }
    )
  })

  function resetWorkspace() {
    Object.assign(workspace, initialWorkspace())
  }

  provide(workspaceKey, workspace)
  return { workspace, resetWorkspace }
}

export function useWorkspace(): Workspace {
  const workspace = inject<Workspace>(workspaceKey)
  if (!workspace) throw new Error('Dashboard workspace is unavailable')
  return workspace
}
