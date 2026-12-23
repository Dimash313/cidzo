'use strict'
let lane = 'all',
  reportRange = 'today',
  posSearch = '',
  editPhoto = '',
  staffSearch = ''
const navItems = [
  ['admin', 'ClipboardList', 'Заказы'],
  ['pos', 'Store', 'Касса'],
  ['kitchen', 'ChefHat', 'Кухня'],
  ['catalog', 'Utensils', 'Меню'],
  ['stats', 'ChartNoAxesCombined', 'Аналитика'],
  ['settings', 'Settings', 'Настройки'],
  ['qr', 'QrCode', 'QR-меню'],
]
const roles = { admin: 'Администратор', cook: 'Повар', cashier: 'Кассир' }
function staffScreen() {
  const allow = { cook: ['kitchen'], cashier: ['pos', 'admin', 'kitchen'], admin: navItems.map((n) => n[0]) }[
    u.role
  ] || ['admin']
  if (!allow.includes(page)) page = allow[0]
  const title = navItems.find((x) => x[0] === page)[2]
  document.title = title + ' · Food Point'
  return `<main class="wrap staff"><div class="bar">${link('./', '<img src="assets/logo.jpg" width="58" height="58" alt="Меню">', 'brand')}<div class="grow"><h3>Food Point</h3><small>Аксу · Демо</small></div>${btn('role', ico('UserRound', 17) + roles[u.role] + ico('ChevronDown', 15), 'pill')}${link('./', ico('ArrowUpRight', 18) + '<span>На сайт</span>', 'btn primary', 'На сайт')}</div>
 <nav class="tabs" aria-label="Панель сотрудников">${navItems
   .filter(([k]) => allow.includes(k))
   .map(([k, ic, l]) => link('#' + k, ico(ic, 18) + l, 'pill ' + (k === page ? 'active' : '')))
   .join('')}</nav>
 <div class="top"><h1>${title}</h1>${page === 'catalog' ? btn('edit:new', ico('Plus', 18) + 'Добавить', 'btn primary') : tag('Демо · это устройство', 'fresh')}</div>
 ${{ admin: staffOrders, pos: register, kitchen: kitchen, catalog: catalog, stats: statistics, settings: settings, qr: codes }[page]()}
 <footer><div class="pair"><small>Тестовые заказы и оплаты · без отправки в кафе. Роли доступны для просмотра.</small>${btn('resetAll', 'Сбросить демо', 'soft')}</div></footer></main>`
}
function controls(o, cook = false) {
  if (o.status === 5) return ''
  let next = o.status === 1 ? 'Начать готовить' : o.status === 2 ? 'Готово' : o.status === 3 ? 'Выдать' : ''
  return (
    '<div class="flex">' +
    (!o.paid && o.status > 0 && !cook
      ? btn('receive:' + o.id, ico('Banknote', 17) + 'Принять оплату', 'btn small')
      : '') +
    (next && (o.status !== 3 || o.paid)
      ? btn('advance:' + o.id + ':' + o.status, next + ico('ArrowRight', 16), 'btn primary small')
      : '') +
    (o.status === 3 && !o.paid ? tag('Ожидает оплаты') : '') +
    (!cook && o.status < 4 ? btn('cancel:' + o.id, 'Отменить', 'soft') : '') +
    '</div>'
  )
}
function orderCard(o, cook = false) {
  return `<article class="panel stack"><div class="pair"><h3>№${o.id} · ${clock(o.slot)}</h3>${statusTag(o)}</div>
 <small>${timeText(o.slot)} · ${t(modes[o.mode])} ${o.table ? e(o.table) : ''} · ${o.channel === 'wa' ? 'WhatsApp' : o.channel === 'online' ? 'Сайт' : 'Касса'}</small>
 ${!cook ? '<b>' + e([o.name, o.phone, o.address].filter(Boolean).join(' · ')) + '</b>' : ''}
 ${o.lines.map((l) => '<div><b>' + l.q + ' × ' + label(l.n) + '</b><small>' + l.details.map(label).join(', ') + '</small></div>').join('')}
 ${o.note ? '<div class="notice">' + e(o.note) + '</div>' : ''}
 ${cook ? '' : moneyRow(o.refund ? 'Возврат' : o.paid ? 'Оплачено · ' + t(payNames[o.pay]) : o.status === 5 ? 'Отменён' : 'К оплате', money(o.total))}
 ${controls(o, cook)}</article>`
}
const metric = (v, n) => '<div class="panel stack"><small>' + e(n) + '</small><h3>' + v + '</h3></div>'
function staffOrders() {
  const list = db.orders.filter((o) => matchLane(o))
  return `<div class="metrics">${metric(db.orders.filter((o) => o.status === 1).length, 'Новые') + metric(db.orders.filter((o) => o.status === 2).length, 'На кухне') + metric(db.orders.filter((o) => o.status === 3).length, 'Готовы') + metric(money(db.orders.filter((o) => o.paid && date(o.paidAt) === date()).reduce((v, o) => v + o.total, 0)), 'Оплачено сегодня')}</div>
 <div class="scroll tabs">${[
   ['all', 'Все'],
   ['active', 'Активные'],
   ['wait', 'Ждут оплаты'],
   ['end', 'Выданы'],
   ['cancelled', 'Отменены'],
 ]
   .map(([a, b]) => btn('lane:' + a, b, 'pill ' + (lane === a ? 'active' : '')))
   .join('')}</div>
 ${list.length ? '<div class="cards">' + list.map((o) => orderCard(o)).join('') + '</div>' : empty('ClipboardList', 'Нет заказов', db.orders.length ? 'Попробуйте другой фильтр.' : 'Оформите тестовую покупку через меню или кассу.', db.orders.length ? btn('lane:all', 'Все заказы', 'btn') : btn('seed', 'Добавить примеры', 'btn primary') + link('./', 'Открыть меню', 'soft'))}`
}
function matchLane(o) {
  return (
    lane === 'all' ||
    (lane === 'wait' && !o.paid && o.status < 4) ||
    (lane === 'active' && [1, 2, 3].includes(o.status)) ||
    (lane === 'end' && o.status === 4) ||
    (lane === 'cancelled' && o.status === 5)
  )
}
function kitchen() {
  return (
    '<div class="board">' +
    [1, 2, 3]
      .map((v) => {
        let list = db.orders.filter((o) => o.status === v).sort((a, b) => a.slot - b.slot)
        return (
          '<section class="stack"><h3>' +
          label(statusNames[v]) +
          ' · ' +
          list.length +
          '</h3>' +
          (list.map((o) => orderCard(o, true)).join('') || '<div class="placeholder">Нет заказов</div>') +
          '</section>'
        )
      })
      .join('') +
    '</div>' +
    (!db.orders.some((o) => [1, 2, 3].includes(o.status)) ? btn('seed', 'Добавить примеры', 'btn') : '')
  )
}
function seed() {
  for (let [j, ids] of [
    [2, 18],
    [1, 17],
    [0, 4],
  ].entries()) {
    const lines = ids.map((id) => buildLine({ id })).filter(Boolean)
    if (!lines.length) continue
    const o = record({
      channel: 'online',
      name: ['Арман', 'Алия', 'Самат'][j],
      lines,
      mode: 'pickup',
      slot: Date.now() + (30 - j * 10) * 60000,
      pay: 'cash',
      ...calculate(lines, db.config, 'pickup', ''),
    })
    o.status = j + 1
    if (j === 2) markPaid(o, 'terminal')
  }
  lane = 'all'
  save(true)
  render()
}
function register() {
  const wait = db.orders.filter((o) => !o.paid && [1, 2, 3].includes(o.status))
  return `<div class="columns"><div class="stack">${wait.length ? '<section class="panel stack"><h3>К оплате</h3>' + wait.map((o) => btn('receive:' + o.id, '№' + o.id + ' · ' + (e(o.name) || t(modes[o.mode])) + '<b>' + money(o.total) + '</b>', 'pair btn')).join('') + '</section>' : ''}
 <input type="search" id="posSearch" placeholder="Найти блюдо" value="${e(posSearch)}" aria-label="Найти блюдо">
 <div id="posItems" class="posItems">${posProducts()}</div></div>
 <aside class="panel stack"><h3>Новый чек</h3>${u.pos.length ? linesView(u.pos, true) + moneyRow('Итого', money(sum(u.pos))) + btn('posNext', 'Оформить заказ', 'btn primary') + btn('clean', 'Очистить', 'soft') : '<p>Выберите блюда. Телефон и регистрация не нужны.</p>'}</aside></div>`
}
function posProducts() {
  return (
    db.items
      .filter((i) => i.active && i.n.toLowerCase().includes(posSearch.trim().toLowerCase()))
      .map((i) =>
        btn('dish:' + i.id, food(i) + '<span>' + label(i.n) + '</span><b>' + money(i.p) + '</b>', 'panel'),
      )
      .join('') || '<p>Ничего не найдено</p>'
  )
}
function nextPOS() {
  pop(
    'Заказ на кассе',
    '<form id="newpos" class="stack">' +
      select('Получение', 'mode', { table: 'В зале', pickup: 'Навынос' }, 'table') +
      field('Стол или имя · по желанию', 'table', '', 'maxlength="35"') +
      field('Комментарий на кухню', 'note', '', 'maxlength="130"') +
      select(
        'Оплата',
        'pay',
        { cash: 'Наличные', terminal: 'Карта', qr: 'QR', later: 'Оплатят позже' },
        'cash',
      ) +
      '<div id="tender"></div><button class="btn primary">На кухню · ' +
      money(sum(u.pos)) +
      '</button></form>',
    'payment',
  )
  tender(sum(u.pos))
}
function tender(amount) {
  const fieldPay = $('dialog [name=pay]')
  fieldPay.onchange = () => {
    $('#tender').innerHTML =
      fieldPay.value === 'cash'
        ? field(
            'Получено наличными, ₸',
            'received',
            amount,
            'required min="' + amount + '" max="9999999" step="1"',
            'number',
          ) + '<div class="pair"><b>Сдача</b><b id="change">0 ₸</b></div>'
        : fieldPay.value === 'later'
          ? '<small>Отметьте оплату перед выдачей.</small>'
          : '<label class="row"><input type="checkbox" required>Подтверждаю тестовую оплату</label>'
    if ($('[name=received]'))
      $('[name=received]').oninput = (x) => {
        $('#change').textContent = money(Math.max(0, +x.target.value - amount))
      }
  }
  fieldPay.onchange()
}
function receive(o) {
  if (!o || o.paid || ![1, 2, 3].includes(o.status)) return
  pop(
    'Оплата · №' + o.id,
    '<form id="receive" class="stack"><input type="hidden" name="id" value="' +
      o.id +
      '">' +
      select('Способ', 'pay', { cash: 'Наличные', terminal: 'Карта', qr: 'QR' }, o.pay) +
      '<div id="tender"></div><button class="btn primary">Подтвердить · ' +
      money(o.total) +
      '</button></form>',
    'payment',
  )
  tender(o.total)
}
function markPaid(o, method, received) {
  if (!o || o.paid || o.status === 5) return
  o.pay = method
  o.paid = true
  o.paidAt = Date.now()
  if (method === 'cash') o.received = +received || o.total
  if (o.status === 0) o.status = 1
}
function receipt(o) {
  pop(
    'Демо-чек №' + o.id,
    '<div class="stack">' +
      linesView(o.lines) +
      summary(o, o.mode) +
      (o.received ? moneyRow('Сдача', money(o.received - o.total)) : '') +
      '<small>Демонстрация. Фискальный чек не формируется.</small>' +
      link('#kitchen', 'На кухню', 'btn primary') +
      btn('close', 'Закрыть', 'btn') +
      '</div>',
  )
}
function catalog() {
  return (
    '<div class="panel stack">' +
    db.items
      .map(
        (i) =>
          '<div class="manage">' +
          food(i) +
          '<div class="grow"><b>' +
          label(i.n) +
          '</b><small>' +
          money(i.p) +
          ' · ' +
          label(categories[i.c]) +
          '</small></div>' +
          btn('toggle:' + i.id, i.active ? 'В меню' : 'Стоп', 'tag ' + (i.active ? 's4' : 's5')) +
          iconBtn('itemLink:' + i.id, 'Share2', 'Копировать ссылку') +
          iconBtn('edit:' + i.id, 'Pencil', 'Изменить') +
          '</div>',
      )
      .join('') +
    '</div>'
  )
}
function editDish(id) {
  const i = item(id) || { id: 'new', n: '', d: '', w: '', p: '', c: 1, img: 2, active: true, extras: true }
  editPhoto = i.photo || ''
  function both(name, k, required = false) {
    let [a, b] = i[k].split('|')
    let opt = 'maxlength="' + (k === 'd' ? 155 : 48) + '" pattern="[^|]*" ' + (required ? 'required' : '')
    return (
      '<div class="twins">' +
      field(name, k, a, opt) +
      field(name + ' · KZ', k + 'k', b, 'maxlength="155" pattern="[^|]*"') +
      '</div>'
    )
  }
  pop(
    'Редактор меню',
    '<form id="editDish" class="stack"><input name="id" type="hidden" value="' +
      i.id +
      '"><div class="row">' +
      food(i, 'tiny') +
      '<label class="field">Заменить фото<input type="file" accept="image/webp,image/jpeg,image/png" id="upload"></label></div>' +
      both('Название', 'n', true) +
      both('Описание', 'd') +
      both('Порция', 'w', true) +
      '<div class="twins">' +
      field('Цена в тенге', 'price', i.p, 'min="1" max="500000" required', 'number') +
      select('Категория', 'category', Object.fromEntries(categories.map((n, j) => [j, n]).slice(1)), i.c) +
      '</div><label class="row"><input type="checkbox" name="extras" ' +
      (i.extras ? 'checked' : '') +
      '>Варианты и добавки категории</label><label class="row"><input type="checkbox" name="active" ' +
      (i.active ? 'checked' : '') +
      '>Показывать в меню</label><button class="btn primary">Сохранить</button></form>',
  )
  $('#upload').onchange = async (ev) => {
    let file = ev.target.files[0]
    if (!file) return
    try {
      if (file.size > 9000000) throw Error()
      let img = await createImageBitmap(file),
        can = document.createElement('canvas')
      can.width = 512
      can.height = 512
      const s = Math.min(img.width, img.height)
      can.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 512, 512)
      editPhoto = can.toDataURL('image/webp', 0.77)
      $('dialog .tiny').src = editPhoto
      img.close()
    } catch {
      $('#upload').value = ''
      $('dialog .field').insertAdjacentHTML('beforeend', '<small>Выберите фото до 9 МБ</small>')
    }
  }
}
function settings() {
  const c = db.config,
    choices = Object.fromEntries(db.items.map((i) => [i.id, i.n]))
  return `<form id="settings" class="columns"><section class="panel stack"><h3>Приём заказов</h3>
 <label class="row"><input name="accept" type="checkbox" ${c.accept ? 'checked' : ''}>Принимать заказы на сайте</label>
 <label class="row"><input name="deliveryOn" type="checkbox" ${c.deliveryOn ? 'checked' : ''}>Доставка</label>
 ${field('Стоимость доставки, ₸', 'delivery', c.delivery, 'min="0" max="50000" required', 'number') + field('Бесплатно от, ₸', 'free', c.free, 'min="0" max="1000000" required', 'number') + field('Приготовление, мин', 'prepare', c.prepare, 'required min="10" max="180"', 'number') + select('Пятница – воскресенье', 'late', { 0: '12:00 – 00:00', 1: '12:00 – 01:00' }, c.late)}
 <h3>Скидка</h3><div class="twins">${field('Промокод', 'promo', c.promo, 'maxlength="20"') + field('Скидка, %', 'discount', c.discount, 'required min="1" max="90"', 'number')}</div>
 </section><section class="stack"><div class="panel stack"><h3>Баннеры на главной</h3>${c.slides.map((id, j) => select('Баннер ' + (j + 1), 'slide' + j, choices, id)).join('')}<button class="btn primary">Сохранить настройки</button></div><div class="panel stack"><h3>Демо-команда</h3><p>Переключение ролей для показа. Авторизация сотрудников не подключена.</p>${db.team.map((m, k) => '<div class="pair">' + e(m.n) + ' · ' + roles[m.role] + iconBtn('delTeam:' + k, 'Trash2', 'Удалить') + '</div>').join('')}${btn('newTeam', ico('Plus', 17) + 'Добавить сотрудника', 'btn')}</div></section></form>`
}
function inReport(stamp) {
  return (
    reportRange === 'all' ||
    date(stamp) >= (reportRange === 'today' ? date() : date(Date.now() - 6 * 86400000))
  )
}
function paidReport() {
  return db.orders.filter((o) => o.paid && inReport(o.paidAt))
}
function statistics() {
  const all = paidReport(),
    total = all.reduce((a, o) => a + o.total, 0),
    dishes = new Map()
  all.forEach((o) => o.lines.forEach((l) => dishes.set(l.n, (dishes.get(l.n) || 0) + l.q)))
  return (
    '<div class="pair report"><div class="segment">' +
    [
      ['today', 'Сегодня'],
      ['week', '7 дней'],
      ['all', 'Всё время'],
    ]
      .map(([a, s]) => btn('range:' + a, s, reportRange === a ? 'chosen' : ''))
      .join('') +
    '</div>' +
    btn('csv', ico('Download', 17) + 'CSV для Excel', 'btn white') +
    '</div><div class="metrics">' +
    metric(money(total), 'Сумма оплат') +
    metric(all.length, 'Оплачено заказов') +
    metric(money(Math.round(total / (all.length || 1))), 'Средний чек') +
    metric(
      [...dishes.values()].reduce((a, x) => a + x, 0),
      'Позиций',
    ) +
    '</div><div class="columns"><section class="panel stack"><h3>Продажи по блюдам</h3>' +
    ([...dishes.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(
        ([n, v]) =>
          moneyRow(n, v) +
          '<div class="meter"><i style="width:' +
          (v / Math.max(...dishes.values())) * 100 +
          '%"></i></div>',
      )
      .join('') || '<p>После оплаты здесь появятся блюда</p>') +
    '</section><section class="panel stack"><h3>Способы оплаты</h3>' +
    Object.entries(payNames)
      .map(([p, n]) => moneyRow(n, money(all.filter((o) => o.pay === p).reduce((a, o) => a + o.total, 0))))
      .join('') +
    '<hr>' +
    moneyRow(
      'Возвраты',
      money(
        db.orders
          .filter((o) => o.refund && inReport(o.refundedAt ?? o.paidAt))
          .reduce((v, o) => v + o.total, 0),
      ),
    ) +
    '<small>По дате оплаты и возврата, время Аксу. Отменённые заказы исключены из продаж.</small></section></div>'
  )
}
function exportCSV() {
  let text = ['Номер;Дата;Время;Канал;Позиции;Скидка;Доставка;Оплата;Сумма']
    .concat(
      paidReport().map((o) =>
        [
          o.id,
          date(o.paidAt),
          clock(o.paidAt),
          o.channel,
          count(o.lines),
          o.discount,
          o.shipping,
          t(payNames[o.pay]),
          o.total,
        ].join(';'),
      ),
    )
    .join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8;' })),
    a = document.createElement('a')
  a.href = url
  a.download = 'FoodPoint-' + date() + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
function codes() {
  return (
    '<section class="panel stack compact center"><h3>Меню на телефоне</h3><canvas id="qr"></canvas><small>' +
    e(base()) +
    '</small><a id="download" class="btn primary" download="FoodPoint.png">Скачать QR</a>' +
    link('./', 'Открыть меню', 'soft') +
    '</section>'
  )
}
function qr() {
  const canvas = $('#qr')
  if (!canvas) return
  function paint() {
    window.makeQR(canvas, base(), { width: 620, margin: 4 }, (err) => {
      if (!err && $('#download')) $('#download').href = canvas.toDataURL()
    })
  }
  if (window.makeQR) return paint()
  const s = document.createElement('script')
  s.src = 'qr.js'
  s.onload = paint
  document.head.append(s)
}
