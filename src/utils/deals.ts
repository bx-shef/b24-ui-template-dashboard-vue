export interface Deal {
  id: number
  title: string
  stage: string
  amount: number
  nextDate: string
  date: string
}

export interface DashboardUser {
  name: string
  notifications: boolean
}

export const profile: DashboardUser = { name: 'Анна Смирнова', notifications: true }

const deals: Deal[] = [
  {
    id: 1,
    title: 'Шкаф в прихожую',
    stage: 'Замер',
    amount: 5600,
    date: '2026-11-10',
    nextDate: '2026-11-13'
  },
  {
    id: 2,
    title: 'Кухня по эскизу',
    stage: 'Эскиз',
    amount: 12500,
    date: '2026-11-12',
    nextDate: '2026-11-16'
  },
  {
    id: 3,
    title: 'Комплект полок',
    stage: 'Эскиз',
    amount: 1800,
    date: '2026-11-15',
    nextDate: '2026-11-19'
  },
  {
    id: 4,
    title: 'Стеллаж в кабинет',
    stage: 'Замер',
    amount: 3200,
    date: '2026-11-18',
    nextDate: '2026-11-20'
  },
  {
    id: 5,
    title: 'Монтаж гардеробной',
    stage: 'Производство',
    amount: 8400,
    date: '2026-11-24',
    nextDate: '2026-11-28'
  },
  {
    id: 6,
    title: 'Тумба в ванную',
    stage: 'Монтаж',
    amount: 2100,
    date: '2026-10-30',
    nextDate: '2026-11-02'
  }
]

export async function loadDeals(fail = false): Promise<Deal[]> {
  await new Promise((resolve) => setTimeout(resolve, 250))
  if (fail) throw new Error('Не удалось загрузить сделки.')
  return deals.map((deal) => ({ ...deal }))
}
