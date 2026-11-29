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
  { id: 1, title: 'Продление договора', stage: 'В работе', amount: 1800, date: '2026-11-12' },
  { id: 2, title: 'Внедрение CRM', stage: 'Новая', amount: 4500, date: '2026-11-21' },
  { id: 3, title: 'Обучение команды', stage: 'Завершена', amount: 900, date: '2026-10-15' }
]

export async function loadDeals(fail = false): Promise<Deal[]> {
  await new Promise(resolve => setTimeout(resolve, 250))
  if (fail) throw new Error('Не удалось загрузить сделки.')
  return deals.map(deal => ({ ...deal }))
}
