// Serverless-функция уведомления юриста в Telegram (бонусное задание).
// Работает на Vercel (папка /api) без дополнительной настройки роутинга.
//
// Настройка (Environment Variables в Vercel):
//   TELEGRAM_BOT_TOKEN — токен бота от @BotFather
//   TELEGRAM_CHAT_ID   — id чата/пользователя, куда слать уведомления
//
// Если переменные не заданы — функция вернёт 200 с skipped:true,
// чтобы прототип не падал (уведомление просто не отправится).

const STATUS_LABELS = {
  new: 'Новый',
  in_progress: 'В работе',
  closed: 'Закрыт',
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { name, phone, status } = req.body || {}
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID

  if (!token || !chatId) {
    return res.status(200).json({ ok: true, skipped: true, reason: 'Telegram не настроен' })
  }

  const text =
    `🆕 Новый клиент в ЮрCRM\n\n` +
    `👤 Имя: ${name}\n` +
    `📞 Телефон: ${phone}\n` +
    `📁 Статус: ${STATUS_LABELS[status] || status}`

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    const data = await tgRes.json()
    if (!data.ok) return res.status(502).json({ ok: false, error: data.description })
    return res.status(200).json({ ok: true })
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message })
  }
}
