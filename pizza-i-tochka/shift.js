'use strict'
let audioCtx,
  previousQueue = new Set(),
  shiftInit = false,
  rangeStart = '',
  rangeEnd = '',
  searchText = '',
  audioOn = false
const dayKey = (t) => new Date(t + 18000000).toISOString().slice(0, 10)
const nowDay = () => dayKey(Date.now())
function alertSound() {
  if (!audioOn || !audioCtx) return
  const osc = audioCtx.createOscillator(),
    gain = audioCtx.createGain()
  osc.type = 'sine'
  osc.frequency.value = 750
  gain.gain.setValueAtTime(0.12, audioCtx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.28)
  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start()
  osc.stop(audioCtx.currentTime + 0.3)
}
function shiftUpdated() {
  if (!db) return
  const ids = db.orders.filter((o) => o.stage === 'queue').map((o) => o.id)
  if (shiftInit && page === 'team' && sub === 'kitchen' && ids.some((id) => !previousQueue.has(id))) alertSound()
  previousQueue = new Set(ids)
  shiftInit = true
}
function elapsed(t) {
  const mins = Math.floor((Date.now() - t) / 60000)
  return mins > 0 ? 'Опоздание ' + mins + ' мин' : mins === 0 ? 'К выдаче' : 'Осталось ' + -mins + ' мин'
}
function updateTimers() {
  for (const el of $$('[data-due]')) {
    el.textContent = elapsed(+el.dataset.due)
    el.classList.toggle('danger', Date.now() > +el.dataset.due)
  }
}
function extraActions(o, at) {
  const isCash = at === 'cash',
    courier = at === 'courier',
    kitchen = at === 'kitchen'
  let html = ''
  if (o.stage === 'late')
    html += notice('Оплата после истечения резерва. Не готовить. Сверьте поступление и оформите возврат.')
  if (isCash && o.refunded)
    html +=
      '<p>Возвращено ' +
      money(o.refunded) +
      '</p>' +
      o.refunds.map((r) => '<small>' + esc(r.reason) + ' · ' + esc(r.reference) + '</small>').join('')
  if (isCash && o.paid && o.stage !== 'refund' && isAdmin())
    html += btn('refund:' + o.id, 'Учесть возврат', 'textbtn full')
  if (kitchen && ['oven', 'ready'].includes(o.stage) && !o.driver)
    html += btn('undo:' + o.id + '-' + o.stage, 'Вернуть на шаг', 'textbtn full')
  if (o.mode === 'delivery' && (courier || isCash) && ['ready', 'road'].includes(o.stage)) {
    html += '<p><b>Курьер · ' + esc(o.driver || 'не назначен') + '</b></p>'
    if (isCash || isAdmin()) html += btn('assign:' + o.id, 'Назначить курьера', 'greenlink')
  }
  return html
}
function cashExtras() {
  return (
    '<div class="rowbtn shiftbar">' +
    btn('entry', ic('plus', 18) + 'Новый заказ', 'pill primary') +
    '<input type="search" id="searchTicket" aria-label="Поиск по номеру или телефону" placeholder="№ заказа или телефон" value="' +
    esc(searchText) +
    '" class="infield"></div>'
  )
}
function runSearch() {
  const search = $('#searchTicket')
  if (!search) return
  searchText = search.value
  const q = searchText.replace(/\D/g, '')
  let count = 0
  for (const el of $$('[data-match]')) {
    el.hidden = !!q && !el.dataset.match.includes(q)
    if (!el.hidden) count++
  }
  if ($('#noTickets')) $('#noTickets').hidden = !!count || !q
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'searchTicket') runSearch()
  if (e.target.closest('#entry')) entryPrice()
})
const selectField = (label, key, list, selected = '') =>
  '<label class="field">' +
  label +
  '<select name="' +
  key +
  '">' +
  list
    .map(
      ([v, t]) =>
        '<option value="' + esc(v) + '" ' + (v === selected ? 'selected' : '') + '>' + esc(t) + '</option>',
    )
    .join('') +
  '</select></label>'
function createTicket() {
  dialog(
    '<h2 id="diagTitle">Новый заказ</h2><p>Внесите заказ из чата, по телефону или из зала один раз. Передача на кухню после проверки оплаты.</p><form id="entry">' +
      selectField(
        'Откуда заказ',
        'source',
        ['WhatsApp', 'Телефон', 'Зал'].map((s) => [s, s]),
      ) +
      selectField('Получение', 'mode', [
        ['pickup', 'Самовывоз'],
        ['delivery', 'Доставка'],
      ]) +
      textfield('Гость', 'who', '', 'Имя или номер стола', 'required maxlength="52"') +
      textfield('Телефон', 'phone', '', 'Для доставки обязателен', 'type="tel" maxlength="25"') +
      textfield('Адрес доставки', 'address', '', 'Улица и дом', 'maxlength="180"') +
      textfield(
        'Приготовить через, мин',
        'minutes',
        db.settings.prep || 0,
        '',
        'type="number" min="0" max="240" required',
      ) +
      textfield('Комментарий', 'note', '', '', 'maxlength="240"') +
      '<h3>Состав заказа</h3>' +
      db.items
        .filter((p) => cap(p.id) > 0)
        .map(
          (p) =>
            '<label class="line recipe">' +
            esc(p.name) +
            ' · ' +
            money(p.price) +
            '<input type="number" aria-label="' +
            esc(p.name) +
            '" value="0" name="item' +
            p.id +
            '" min="0" max="' +
            cap(p.id) +
            '"></label>',
        )
        .join('') +
      textfield('Номер чека', 'code', '', 'Например, DEMO-1122', 'minlength="2" maxlength="100" required') +
      '<p id="entrySum" role="status"></p><button class="pill primary full">Передать на проверку</button></form>',
    'editmodal',
  )
  entryPrice()
}
function readEntry() {
  const d = Object.fromEntries(new FormData($('#entry'))),
    items = {}
  for (const p of db.items) if (+d['item' + p.id] > 0) items[p.id] = +d['item' + p.id]
  const total = Object.entries(items).reduce(
    (v, [k, n]) => v + db.items[k].price * n,
    d.mode === 'delivery' ? db.settings.delivery : 0,
  )
  return { ...d, minutes: +d.minutes, type: 'entry', cart: items, total }
}
function entryPrice() {
  const d = readEntry()
  $('#entrySum').textContent =
    d.mode === 'delivery' && !db.settings.freeDelivery && !db.settings.delivery
      ? 'Сначала установите стоимость доставки в настройках.'
      : 'Сумма · ' + money(d.total)
}
function showRefund(o) {
  const remaining = o.total - (o.refunded || 0)
  dialog(
    '<h2 id="diagTitle">Возврат №' +
      o.id +
      '</h2>' +
      notice(
        live
          ? 'Сначала проведите возврат в банке или кассе. Здесь фиксируется только подтверждённая операция.'
          : 'Демо. Это учебная запись. Списаний и переводов нет.',
      ) +
      '<form id="refund"><input type="hidden" name="id" value="' +
      o.id +
      '">' +
      textfield('Сумма, ₸', 'amount', remaining, '', 'type="number" min="1" max="' + remaining + '" required') +
      textfield('Причина', 'reason', '', '', 'minlength="2" maxlength="150" required') +
      textfield(
        'Уникальный номер возврата',
        'reference',
        live ? '' : 'DEMO-' + o.id + '-' + remaining,
        '',
        'minlength="2" maxlength="80" required',
      ) +
      (o.used
        ? '<label class="rowbtn"><input type="checkbox" name="restock">Вернуть сырьё на склад при полном возврате, если кухня его не использовала</label>'
        : '') +
      '<label class="rowbtn"><input type="checkbox" required>Возврат подтверждён, сумма верна</label><button class="pill primary full">Сохранить запись</button></form>',
  )
}
function scheduleForm() {
  const v = db.settings.schedule?.split(',') || []
  return (
    textfield(
      'Минимум на приготовление, мин',
      'prep',
      db.settings.prep || 0,
      '',
      'type="number" min="0" max="180"',
    ) +
    '<details class="hours"><summary>Расписание · Шымкент</summary><label class="rowbtn"><input type="checkbox" name="timed" ' +
    (v.length ? 'checked' : '') +
    '>Принимать заказы по графику</label><small>Без графика приём включается вручную. Если конец раньше начала, смена заканчивается на следующий день.</small>' +
    [1, 2, 3, 4, 5, 6, 0]
      .map((i) => {
        const name = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'][i],
          times = v[i]?.split('-') || []
        return (
          '<div class="timeRow"><label><input type="checkbox" name="day' +
          i +
          '" ' +
          (v[i] !== 'off' ? 'checked' : '') +
          '>' +
          name +
          '</label>' +
          ['Начало', 'Конец']
            .map(
              (part, j) =>
                '<input aria-label="' +
                name +
                ' ' +
                part +
                '" name="t' +
                i +
                j +
                '" type="time" value="' +
                (times.length === 2 ? esc(times[j]) : j ? '22:00' : '10:00') +
                '">',
            )
            .join('') +
          '</div>'
        )
      })
      .join('') +
    '</details>'
  )
}
function scheduleValue(d) {
  if (!d.timed) return ''
  return Array.from({ length: 7 }, (_, i) =>
    d['day' + i] ? d['t' + i + '0'] + '-' + d['t' + i + '1'] : 'off',
  ).join(',')
}
function confirmStock(f, d) {
  const i = +d.id
  if (d.kind === 'Пересчёт')
    return {
      type: 'count',
      id: i,
      value: +d.amount,
      expected: +d.expected,
      reason: d.why || 'Фактический остаток',
    }
  if (!+d.amount) throw Error('Введите количество больше нуля')
  return {
    type: 'stock',
    id: i,
    delta: (d.kind === 'Поставка' ? 1 : -1) * Number(d.amount),
    reason: d.kind + (d.why ? ' · ' + d.why : ''),
  }
}
async function photoValue(file) {
  if (!file?.size) return undefined
  if (!['image/webp', 'image/jpeg', 'image/png'].includes(file.type) || file.size > 14000000)
    throw Error('Нужен JPG, PNG или WebP до 14 МБ')
  const bitmap = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    for (const edge of [1100, 840, 580, 360]) {
      const f = Math.min(1, edge / Math.max(bitmap.width, bitmap.height))
      canvas.width = Math.max(1, Math.round(bitmap.width * f))
      canvas.height = Math.max(1, Math.round(bitmap.height * f))
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const data = canvas.toDataURL('image/webp', 0.82)
      if (data.length < 185000) return data
    }
    throw Error('Выберите изображение меньшего размера')
  } finally {
    bitmap.close()
  }
}
function visualForm() {
  return (
    '<details class="hours"><summary>Логотип и обложка</summary><small>JPG, PNG или WebP до 14 МБ. Фотографии сжимаются в браузере.</small>' +
    ['logo', 'cover']
      .map(
        (k) =>
          '<label class="field">' +
          (k === 'logo' ? 'Логотип заведения' : 'Обложка меню') +
          '<input type="file" name="' +
          k +
          '" accept="image/webp,image/jpeg,image/png"></label>' +
          (db.settings[k]
            ? '<label class="rowbtn"><input type="checkbox" name="clear' + k + '">Вернуть пример</label>'
            : ''),
      )
      .join('') +
    '</details>'
  )
}
function menuExtras(p) {
  const categories = [...new Set(db.items.map(group))]
  return (
    '<label class="field">Категория<input name="group" list="groups" maxlength="30" required value="' +
    esc(groupLabel(group(p))) +
    '"></label><datalist id="groups">' +
    categories.map((k) => '<option value="' + groupLabel(k) + '"></option>').join('') +
    '</datalist>' +
    textfield('Название на казахском', 'nameKK', p.nameKK || '', '', 'maxlength="60"') +
    textfield('Состав на казахском', 'descKK', p.descKK || '', '', 'maxlength="220"') +
    textfield(
      'Подтверждённый вес, г (0 — скрыть)',
      'weight',
      p.weight || 0,
      '',
      'type="number" min="0" max="20000"',
    ) +
    '<label class="field">Фото до 14 МБ · JPG, PNG, WebP<input type="file" name="photo" accept="image/webp,image/jpeg,image/png"></label>' +
    (p.photo ? '<label class="rowbtn"><input type="checkbox" name="discard">Убрать фото</label>' : '')
  )
}
async function doShift(a, raw) {
  const [id, from] = String(raw || '').split('-'),
    o = db.orders.find((x) => x.id === +id)
  if (a === 'entry') return createTicket()
  if (a === 'refund') return showRefund(o)
  if (a === 'assign')
    return dialog(
      '<h2 id="diagTitle">Курьер заказа №' +
        id +
        '</h2><form id="assign"><input type="hidden" name="id" value="' +
        id +
        '">' +
        (db.drivers?.length
          ? selectField(
              'Сотрудник',
              'driver',
              db.drivers.map((v) => [v, v]),
              o.driver,
            )
          : textfield('Имя курьера', 'driver', o.driver || '', '', 'required maxlength="52"')) +
        '<button class="pill primary full">Назначить</button></form>',
    )
  if (a === 'undo') await mutate({ type: 'undo', id: +id, from })
  if (a === 'sound') {
    audioCtx ||= new AudioContext()
    await audioCtx.resume()
    audioOn = !audioOn
    alertSound()
  }
  if (a === 'dateRange') {
    rangeStart = $('#rangeStart').value
    rangeEnd = $('#rangeEnd').value
    if (!rangeStart || !rangeEnd || rangeStart > rangeEnd) return toast('Проверьте даты')
    period = 'custom'
  }
  render()
}
function numbers() {
  const within = (t) =>
    period === 'all' ||
    (period === 'day' ? dayKey(t) === nowDay() : dayKey(t) >= rangeStart && dayKey(t) <= rangeEnd)
  const paid = db.orders.filter((o) => o.paid && within(o.paidAt))
  const refunds = db.orders.flatMap((o) =>
    (o.refunds || []).filter((r) => within(r.stamp)).map((r) => ({ ...r, order: o })),
  )
  const sumBy = (l, k) => l.reduce((n, o) => n + o[k], 0)
  const gross = sumBy(paid, 'total'),
    returned = sumBy(refunds, 'amount'),
    positions = new Map()
  for (const o of paid) for (const l of o.lines) positions.set(l.id, (positions.get(l.id) || 0) + l.qty)
  return { paid, refunds, gross, returned, positions, sumBy }
}
function reports() {
  const { paid, refunds, gross, returned, positions, sumBy } = numbers()
  const stats = [
    ['После возвратов', money(gross - returned)],
    ['Поступления', money(gross)],
    ['Возвраты', money(returned)],
    ['Заказов оплачено', paid.length],
    [
      'Картой',
      money(
        sumBy(
          paid.filter((o) => o.pay === 'card'),
          'total',
        ),
      ),
    ],
    [
      'Перевод и чек',
      money(
        sumBy(
          paid.filter((o) => o.pay !== 'card'),
          'total',
        ),
      ),
    ],
    ['В том числе доставка', money(sumBy(paid, 'fee'))],
    ['Средний чек', money(paid.length ? Math.round(gross / paid.length) : 0)],
    ['Выдано', paid.filter((o) => o.stage === 'done').length],
  ]
  const sorted = [...positions].sort((a, b) => b[1] - a[1])
  return (
    '<div class="bar slim"><div class="seg">' +
    btn('period:day', 'Сегодня', period === 'day' ? 'active' : '') +
    btn('period:all', 'За всё время', period === 'all' ? 'active' : '') +
    '</div>' +
    btn('export', 'Скачать CSV', 'pill outline') +
    '</div>' +
    '<div class="rowbtn dates"><label>С <input type="date" id="rangeStart" value="' +
    (rangeStart || nowDay()) +
    '"></label><label>По <input type="date" id="rangeEnd" value="' +
    (rangeEnd || nowDay()) +
    '"></label>' +
    btn('dateRange', 'Показать', 'pill ' + (period === 'custom' ? 'primary' : 'outline')) +
    '</div>' +
    '<div class="stats">' +
    stats.map(([t, n]) => '<div class="box"><span>' + t + '</span><h2>' + n + '</h2></div>').join('') +
    '</div><div class="box"><h3>Оплаченные позиции до возвратов</h3>' +
    (sorted
      .map(
        ([id, n]) =>
          '<div class="line"><span>' +
          esc(db.items[id].name) +
          '</span><b>' +
          n +
          ' шт.</b></div><div class="meter"><i style="width:' +
          Math.round((n * 100) / sorted[0][1]) +
          '%"></i></div>',
      )
      .join('') || '<p>Нет продаж за период</p>') +
    '</div><p>Часовой пояс Шымкента. Продажи по дате оплаты, возвраты по дате операции. Заказы из чата нужно внести вручную.</p>'
  )
}
function exportSheet() {
  const { paid, refunds } = numbers()
  const row = (o, n, t, r) => [
    o.id,
    dayKey(t),
    Pizza.clock(t),
    n,
    r ? 0 : o.fee,
    r ? 'Возврат' : 'Платёж',
    method(o),
    Pizza.stages[o.stage],
    o.pay === 'card' ? 'Карта' : 'Перевод',
    o.source || 'Сайт',
    o.lines.map((l) => l.qty + ' × ' + l.name).join(', '),
    r?.reference || '',
  ]
  const lines = [
    [
      '№',
      'Дата',
      'Время',
      'Сумма KZT',
      'Доставка KZT',
      'Операция',
      'Получение',
      'Этап',
      'Оплата',
      'Источник',
      'Блюда',
      'Возврат',
    ],
    ...paid.map((o) => row(o, o.total, o.paidAt)),
    ...refunds.map((r) => row(r.order, -r.amount, r.stamp, r)),
  ]
  const cell = (v) =>
    '"' +
    String(v)
      .replace(/^\s*[=+@-]/, (s) => (typeof v === 'number' ? s : "'" + s))
      .replace(/"/g, '""') +
    '"'
  const l = document.createElement('a')
  l.href = URL.createObjectURL(
    new Blob(['\uFEFF' + lines.map((r) => r.map(cell).join(';')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  )
  l.download = 'pizza-' + nowDay() + '.csv'
  l.click()
  setTimeout(() => URL.revokeObjectURL(l.href), 2500)
}
