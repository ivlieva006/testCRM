import { useEffect, useMemo, useState } from 'react'
import { STATUSES, DEFAULT_STATUS, statusById, nextStatus } from './statuses.js'
import { notifyNewClient } from './notify.js'

const STORAGE_KEY = 'lawyer-crm.clients.v1'

// Демо-данные при первом заходе, чтобы таблица не была пустой.
const SEED = [
  { id: 'c1', name: 'Иванов Иван', phone: '+7 900 111-22-33', status: 'new' },
  { id: 'c2', name: 'Петрова Анна', phone: '+7 900 222-33-44', status: 'in_progress' },
  { id: 'c3', name: 'ООО «Рассвет»', phone: '+7 495 333-44-55', status: 'closed' },
]

function loadClients() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* повреждённые данные — стартуем с демо */
  }
  return SEED
}

function makeId() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export default function App() {
  const [clients, setClients] = useState(loadClients)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState(DEFAULT_STATUS)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)

  // Сохраняем в localStorage при каждом изменении.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients))
  }, [clients])

  // Счётчики по статусам.
  const counts = useMemo(() => {
    const acc = Object.fromEntries(STATUSES.map((s) => [s.id, 0]))
    for (const c of clients) acc[c.status] = (acc[c.status] ?? 0) + 1
    return acc
  }, [clients])

  function showToast(text, kind = 'info') {
    setToast({ text, kind })
    setTimeout(() => setToast(null), 3500)
  }

  async function handleAdd(e) {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    if (!trimmedName) return setError('Укажите имя клиента')
    if (!trimmedPhone) return setError('Укажите телефон')

    const client = { id: makeId(), name: trimmedName, phone: trimmedPhone, status }
    setClients((prev) => [client, ...prev])
    setName('')
    setPhone('')
    setStatus(DEFAULT_STATUS)
    setError('')
    showToast(`Клиент «${client.name}» добавлен`, 'success')

    // Бонус: уведомление юристу (не блокирует UI).
    const res = await notifyNewClient(client)
    if (res.ok) showToast(`Уведомление отправлено юристу`, 'success')
  }

  function setClientStatus(id, newStatus) {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c)))
  }

  function advanceStatus(id, current) {
    setClientStatus(id, nextStatus(current))
  }

  function removeClient(id) {
    setClients((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <span className="logo">⚖️</span>
          <div>
            <h1>ЮрCRM</h1>
            <p className="subtitle">Клиенты и статусы дел</p>
          </div>
        </div>
        <div className="total">Всего клиентов: <b>{clients.length}</b></div>
      </header>

      {/* Счётчики по статусам */}
      <section className="counters">
        {STATUSES.map((s) => (
          <div className="counter" key={s.id} style={{ '--accent': s.color }}>
            <div className="counter-value">{counts[s.id]}</div>
            <div className="counter-label">
              <span className="dot" style={{ background: s.color }} />
              {s.label}
            </div>
          </div>
        ))}
      </section>

      {/* Форма добавления клиента */}
      <section className="card">
        <h2>Добавить клиента</h2>
        <form className="add-form" onSubmit={handleAdd}>
          <input
            className="input"
            placeholder="Имя клиента"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Имя клиента"
          />
          <input
            className="input"
            placeholder="Телефон"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-label="Телефон"
          />
          <select
            className="input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Статус дела"
          >
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
          <button className="btn btn-primary" type="submit">Добавить</button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      {/* Таблица клиентов */}
      <section className="card">
        <h2>Список клиентов</h2>
        {clients.length === 0 ? (
          <p className="empty">Клиентов пока нет — добавьте первого через форму выше.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Имя</th>
                  <th>Телефон</th>
                  <th>Статус дела</th>
                  <th className="col-actions">Действия</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => {
                  const s = statusById(c.status)
                  return (
                    <tr key={c.id}>
                      <td data-label="Имя">{c.name}</td>
                      <td data-label="Телефон">{c.phone}</td>
                      <td data-label="Статус">
                        <select
                          className="status-select"
                          value={c.status}
                          onChange={(e) => setClientStatus(c.id, e.target.value)}
                          style={{ color: s.color, borderColor: s.color }}
                        >
                          {STATUSES.map((st) => (
                            <option key={st.id} value={st.id}>{st.label}</option>
                          ))}
                        </select>
                      </td>
                      <td data-label="Действия" className="col-actions">
                        <button
                          className="btn btn-ghost"
                          onClick={() => advanceStatus(c.id, c.status)}
                          title="Перевести в следующий статус"
                        >
                          Следующий →
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => removeClient(c.id)}
                          title="Удалить клиента"
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {toast && <div className={`toast toast-${toast.kind}`}>{toast.text}</div>}
    </div>
  )
}
