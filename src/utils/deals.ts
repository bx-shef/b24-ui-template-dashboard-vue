export interface Deal {
  id: number
  title: string
  stage: string
  amount: number
  date: string
}

export interface DashboardUser {
  name: string
  notifications: boolean
}

export const profile: DashboardUser = { name: 'Анна Смирнова', notifications: true }

const deals: Deal[] = [
  { id: 1, title: 'Шкаф в прихожую', stage: 'Замер', amount: 5600, date: '2026-11-10' },
  { id: 2, title: 'Кухня по эскизу', stage: 'Эскиз', amount: 12500, date: '2026-11-12' },
  { id: 3, title: 'Комплект полок', stage: 'Эскиз', amount: 1800, date: '2026-11-15' },
  { id: 4, title: 'Стеллаж в кабинет', stage: 'Замер', amount: 3200, date: '2026-11-18' },
  { id: 5, title: 'Монтаж гардеробной', stage: 'Эскиз', amount: 8400, date: '2026-11-24' },
  { id: 6, title: 'Тумба в ванную', stage: 'Монтаж', amount: 2100, date: '2026-10-30' }
]

export async function loadDeals(fail = false): Promise<Deal[]> {
  await new Promise((resolve) => setTimeout(resolve, 250))
  if (fail) throw new Error('Не удалось загрузить сделки.')
  return deals.map((deal) => ({ ...deal }))
}
