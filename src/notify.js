// Отправка уведомления юристу при добавлении клиента (бонусное задание).
//
// Работает через serverless-функцию /api/notify (см. api/notify.js), которая
// шлёт сообщение в Telegram. Если функция не задеплоена или не настроены токены —
// прототип продолжает работать без ошибок (уведомление просто не уходит).
export async function notifyNewClient(client) {
  try {
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: client.name,
        phone: client.phone,
        status: client.status,
      }),
    })
    if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` }
    return { ok: true }
  } catch (e) {
    // Локально без serverless-функции сюда попадём — это нормально.
    return { ok: false, reason: e.message }
  }
}
