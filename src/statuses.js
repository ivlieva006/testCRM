// Единый источник правды для статусов дел.
// order задаёт порядок "жизненного цикла" клиента: Новый → В работе → Закрыт.
export const STATUSES = [
  { id: 'new', label: 'Новый', color: '#2563eb', order: 0 },
  { id: 'in_progress', label: 'В работе', color: '#d97706', order: 1 },
  { id: 'closed', label: 'Закрыт', color: '#16a34a', order: 2 },
]

export const DEFAULT_STATUS = 'new'

export const statusById = (id) => STATUSES.find((s) => s.id === id) ?? STATUSES[0]

// Следующий статус по кругу — для кнопки быстрого продвижения дела.
export function nextStatus(id) {
  const idx = STATUSES.findIndex((s) => s.id === id)
  return STATUSES[(idx + 1) % STATUSES.length].id
}
