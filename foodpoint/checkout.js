'use strict'
const fulfil = () => (staff ? 'pos' : 'cart')
function buildLine(spec, owner = '') {
  const i = item(spec.id)
  if (!i?.active) return null
  const [v, a] = i.extras ? options[i.c] : []
  let price = i.p,
    details = [],
    size = !!(v && spec.size),
    add = []
  if (v) {
    if (size) price += v[3] === 'twice' ? price : v[3]
    details.push(v[size ? 2 : 1])
  }
  if (a)
    for (let j = 1; j < a.length; j += 2)
      if (spec.add?.includes(j)) {
        price += a[j + 1]
        details.push(a[j])
        add.push(j)
      }
  return {
    id: i.id,
    size,
    add,
    q: Math.max(1, Math.min(99, parseInt(spec.q) || 1)),
    n: i.n,
    price,
    details,
    owner,
    source: spec.source,
  }
}
function merge(lines, line) {
  const same = lines.find(
    (l) =>
      l.id === line.id &&
      l.size === line.size &&
      l.add.join() == line.add.join() &&
      l.source === line.source &&
      l.owner === line.owner,
  )
  if (same && same.q + line.q <= 99) same.q += line.q
  else lines.push(line)
}
function showDish(id, index = -1) {
  let i = item(id)
  if (!i?.active) return toast('Блюдо недоступно|Тағам қолжетімсіз')
  editing = index
  position = index < 0 ? buildLine({ id }) : structuredClone(u[fulfil()][index])
  const [v, a] = i.extras ? options[i.c] : []
  pop(
    label(i.n),
    `<div class="product">
 <div class="productPhoto ${i.img === 25 ? 'combo' : ''}">${food(i, '', false)}
 ${staff ? '' : iconBtn('share:' + i.id, 'Share2', 'Ссылка на блюдо|Тағамға сілтеме')}</div>
 <div class="row"><b>${label(i.w)}</b> · <span>${money(i.p)}</span></div>
 <p>${label(i.d)}</p>
 ${v ? '<h4>' + label(v[0]) + '</h4><div class="segment">' + [1, 2].map((j) => btn('size:' + j, label(v[j]), (j === 2) === position.size ? 'chosen' : '')).join('') + '</div>' : ''}
 ${a ? '<h4>' + label(a[0]) + '</h4><div class="adds">' + a.map((x, j) => (j % 2 ? '<label><input type="checkbox" data-extra="' + j + '" ' + (position.add.includes(j) ? 'checked' : '') + '>' + label(x) + '<span>' + (a[j + 1] ? '+' + money(a[j + 1]) : '') + '</span></label>' : '')).join('') + '</div>' : ''}
 <small>${t('Если у вас есть аллергия, уточните состав у кафе.|Аллергияңыз болса, құрамын кафеден нақтылаңыз.')}</small></div>
 <div class="modalAction" id="addBox"></div>`,
    'foodDialog',
  )
  drawPrice()
}
function drawPrice() {
  position = buildLine(position, position.owner)
  if (!position) {
    closePop()
    render()
    return toast('Блюдо недоступно|Тағам қолжетімсіз')
  }
  $('#addBox').innerHTML =
    stepper(position.q, 'quantity') +
    btn(
      'add',
      (editing < 0 ? t('Добавить|Қосу') : t('Сохранить|Сақтау')) + ' · ' + money(sum([position])),
      'btn primary',
    )
}
function commitLine() {
  const lines = u[fulfil()]
  if (editing >= 0) lines.splice(editing, 1, position)
  else merge(lines, position)
  save()
  closePop()
  if (location.hash.startsWith('#dish/')) window.history.replaceState(null, '', '#menu')
  render()
  toast(
    editing >= 0
      ? 'Изменения сохранены|Өзгерістер сақталды'
      : staff
        ? 'Добавлено в чек'
        : 'Добавлено в корзину|Себетке қосылды',
  )
}
function linesView(lines, editable = false) {
  return lines
    .map((l, j) => {
      let i = item(l.id)
      return `<div class="foodline">${i ? food(i) : ''}<div class="lineMain">
 ${l.owner ? tag(e(l.owner)) : ''}
 ${editable ? btn('editline:' + j, label(l.n) + ico('Pencil', 14), 'text') : '<b>' + label(l.n) + '</b>'}
 <small>${l.details.map(label).join(', ')}</small>
 <div class="pair">${editable ? stepper(l.q, 'line:' + j) : '<small>' + l.q + ' × ' + money(l.price) + '</small>'}<b>${money(sum([l]))}</b></div>
 </div>${editable ? iconBtn('remove:' + j, 'X', 'Удалить|Жою', 'soft', 18) : ''}</div>`
    })
    .join('')
}
const summary = ({ gross, discount, shipping, total }, mode) =>
  '<div class="stack totals">' +
  moneyRow('Блюда|Тағамдар', money(gross)) +
  (discount ? moneyRow('Скидка|Жеңілдік', '−' + money(discount)) : '') +
  (mode === 'delivery'
    ? moneyRow('Доставка|Жеткізу', shipping ? money(shipping) : t('Бесплатно|Тегін'))
    : '') +
  '<div class="pair total"><b>' +
  t('Итого|Барлығы') +
  '</b><b>' +
  money(total) +
  '</b></div></div>'
const cartBill = () => calculate(u.cart, db.config, u.mode, u.code)
function modeSwitch() {
  if (!db.config.deliveryOn && u.mode === 'delivery') u.mode = 'pickup'
  return (
    '<div class="segment">' +
    (db.config.deliveryOn ? ['pickup', 'delivery'] : ['pickup'])
      .map((m) =>
        btn(
          'mode:' + m,
          ico(m === 'pickup' ? 'Store' : 'Bike', 18) + label(modes[m]),
          u.mode === m ? 'chosen' : '',
        ),
      )
      .join('') +
    '</div>'
  )
}
const demoInfo = () =>
  '<div class="notice">' +
  ico('Info', 18) +
  t(
    'Демо. Используйте вымышленные данные. В кафе ничего не отправится, деньги не спишутся.|Демо. Ойдан шығарылған деректерді пайдаланыңыз. Кафеге жіберілмейді, ақша алынбайды.',
  ) +
  '</div>'
const miniChoice = (list) =>
  '<div class="scroll">' +
  list
    .map((i) =>
      btn(
        'dish:' + i.id,
        food(i) + '<div>' + label(i.n) + '<small>' + money(i.p) + '</small></div>' + ico('Plus', 18),
        'mini',
      ),
    )
    .join('') +
  '</div>'
function cart() {
  if (!u.cart.length)
    return (
      sec('Корзина|Себет') +
      empty(
        'ShoppingBag',
        'Здесь пока пусто|Себетіңіз бос',
        'Выберите блюда из меню|Мәзірден тағам таңдаңыз',
        menuLink(),
      )
    )
  const pick = [17, 18, 22, 15, 11, 19, 4]
    .map(item)
    .filter((i) => i?.active && !u.cart.some((l) => l.id === i.id))
  const owner = [...new Set(u.cart.map((l) => l.owner))],
    c = db.config
  return (
    sec('Корзина|Себет', btn('clean', ico('Trash2', 17) + t('Очистить|Тазарту'), 'soft')) +
    `
 <div class="columns"><div class="stack"><div class="panel">${linesView(u.cart, true)}${menuLink()}</div>
 ${owner.some(Boolean) ? '<div class="panel stack"><h3>' + t('Кто сколько заказал|Қатысушылар') + '</h3>' + owner.map((o) => moneyRow(o || 'Мой заказ|Менің тапсырысым', money(sum(u.cart.filter((l) => l.owner === o))))).join('') + '</div>' : ''}
 ${pick.length ? '<h3>' + t('К вашему заказу|Қоса алыңыз') + '</h3>' + miniChoice(pick) : ''}
 ${link('#together', ico('UsersRound') + t('Заказать вместе|Бірге тапсырыс беру') + ico('ChevronRight'), 'btn white')}
 </div><aside class="panel stack">${modeSwitch()}
 <small>${u.mode === 'pickup' ? t('Донентаева, 17В · 2 этаж|Дөнентаев, 17В · 2-қабат') : t('Бесплатная доставка от |Тегін жеткізу ') + money(c.free)}</small>
 <form id="promo" class="row"><input aria-label="Промокод" maxlength="20" name="code" placeholder="${t('Промокод|Промокод')}" value="${e(u.code)}"><button class="round" aria-label="OK">${ico('Check')}</button></form>
 ${c.promo ? '<small>' + t('Для демо|Демо үшін') + ' · ' + e(c.promo) + ' (−' + c.discount + '%)</small>' : ''}
 ${summary(cartBill(), u.mode)}
 ${c.accept ? link('#checkout', t('Оформить заказ|Рәсімдеу') + ico('ArrowRight', 20), 'btn primary') : '<p>' + t('Приём заказов приостановлен|Тапсырыс қабылдау тоқтатылды') + '</p>'}
 ${demoInfo()}</aside></div>`
  )
}
let checkoutState = {}
function checkout() {
  if (!u.cart.length || !db.config.accept) return cart()
  let methods = { wa: 'Через WhatsApp|WhatsApp арқылы', online: 'На сайте · демо|Сайтта · демо' }
  const o = checkoutState,
    times = slots(db.config)
  return (
    sec('Оформление|Рәсімдеу') +
    `<form id="checkout" class="columns">
 <div class="stack"><section class="panel stack"><h3>${t('Как получить заказ?|Қалай аласыз?')}</h3>
 ${modeSwitch()}
 ${u.mode === 'delivery' ? field('Адрес в Аксу|Ақсу қаласындағы мекенжай', 'address', o.address ?? u.address, 'placeholder="Абая, 10, кв. 2" required minlength="4" maxlength="150"') + '<label class="row"><input name="remember" type="checkbox" ' + (u.address ? 'checked' : '') + '>' + t('Запомнить адрес на устройстве|Мекенжайды сақтау') + '</label>' : btn('location', ico('MapPin') + t('Донентаева, 17В · 2 этаж|Дөнентаев, 17В · 2-қабат'), 'soft')}
 ${select('К какому времени|Қай уақытқа', 'slot', Object.fromEntries(times.map((s, j) => [s, (j ? '' : t('Ближайшее|Ең жақын') + ' · ') + timeText(s)])), o.slot || times[0])}
 </section><section class="panel stack"><h3>${t('Ваши данные|Деректеріңіз')}</h3>${demoInfo()}
 <div class="twins">${field('Имя|Аты', 'name', o.name || '', 'required maxlength="40" autocomplete="off" placeholder="Айдана"')}${field('Телефон|Телефон', 'phone', o.phone || '', 'required minlength="10" maxlength="22" autocomplete="off" placeholder="+7 700 000 00 00"', 'tel')}</div>
 ${btn('sample', ico('Sparkles', 17) + t('Заполнить примером|Үлгімен толтыру'), 'soft')}
 ${field('Комментарий для кухни|Асүйге ескерту', 'note', o.note || '', 'maxlength="180"')}
 </section></div>
 <aside class="panel stack"><h3>${t('Ваш заказ|Тапсырысыңыз')}</h3>${u.cart.map((l) => moneyRow(l.q + ' × ' + t(l.n), money(l.q * l.price))).join('')}
 ${summary(cartBill(), u.mode)}
 ${select('Как оформить заказ|Тапсырыс беру жолы', 'channel', methods, o.channel || 'wa')}
 <div id="paymethod"></div><button id="go" class="btn primary"></button><small id="methodNote"></small>
 </aside></form>`
  )
}
function showMethods(preferred) {
  const online = $('[name=channel]').value === 'online'
  $('#paymethod').innerHTML = select(
    'Способ оплаты|Төлем түрі',
    'pay',
    online ? payNames : { cash: payNames.cash, terminal: payNames.terminal },
    preferred || (online ? 'card' : 'cash'),
  )
  $('#go').innerHTML =
    ico(online ? 'ShoppingBag' : 'MessageCircle') +
    (online ? t('Продолжить|Жалғастыру') : t('Показать сообщение|Хабарламаны көру'))
  $('#methodNote').textContent = online
    ? t('Оплата и передача на кухню в режиме демо.|Төлем мен асүйге жіберу демо режимінде.')
    : t(
        'Вы увидите текст для WhatsApp. Чат выбираете сами, кафе его автоматически не получит.|WhatsApp үшін мәтінді көресіз. Жіберу өшірілген.',
      )
}
function verifyCart(redirect = true) {
  let changed = false
  u.cart = u.cart
    .map((l) => {
      const x = buildLine(l, l.owner)
      if (!x || l.price !== x.price || l.n !== x.n || l.details.join() !== x.details.join()) changed = true
      return x
    })
    .filter(Boolean)
  if (changed) save()
  if (changed && redirect) {
    go('cart')
    toast('Меню изменилось. Проверьте корзину|Мәзір өзгерді. Себетті тексеріңіз')
  }
  return !changed
}
function message(o) {
  return [
    t('Здравствуйте, Food Point!|Сәлеметсіз бе, Food Point!'),
    t(modes[o.mode]) + ' · ' + timeText(o.slot),
    o.address,
    ...o.lines.map(
      (l) =>
        (l.owner ? l.owner + ' · ' : '') +
        l.q +
        ' × ' +
        t(l.n) +
        ' ' +
        l.details.map(t).join(', ') +
        ' — ' +
        money(l.price * l.q),
    ),
    o.discount ? t('Скидка|Жеңілдік') + ' −' + money(o.discount) : '',
    o.mode === 'delivery' ? t('Доставка|Жеткізу') + ' ' + money(o.shipping) : '',
    t('Итого|Барлығы') + ' ' + money(o.total),
    t(payNames[o.pay]),
    o.name + ' · ' + o.phone,
    o.note,
  ]
    .filter(Boolean)
    .join('\n')
}
const demoMessage = (o) => t('ДЕМО · НЕ ГОТОВИТЬ|ДЕМО · ДАЙЫНДАУ КЕРЕК ЕМЕС') + '\n' + message(o)
let pending = null
function handleCheckout(o) {
  if (!verifyCart()) return
  if (
    !/^[+\d ()-]+$/.test(o.phone) ||
    !/^(?:7|8)?7\d{9}$/.test(o.phone.replace(/\D/g, '')) ||
    !o.name.trim() ||
    (u.mode === 'delivery' && !o.address?.trim())
  )
    return toast('Проверьте данные и номер +7 7XX XXX XX XX|Деректерді тексеріңіз')
  if (!slots(db.config).includes(+o.slot)) {
    checkoutState = o
    render()
    return toast('Выберите другое время|Басқа уақыт таңдаңыз')
  }
  if (u.mode === 'delivery') u.address = o.remember ? o.address : ''
  pending = {
    ...cartBill(),
    mode: u.mode,
    name: o.name.trim(),
    note: o.note,
    phone: o.phone,
    address: o.address || '',
    slot: +o.slot,
    pay: o.pay,
    channel: o.channel,
    lines: structuredClone(u.cart),
  }
  if (o.channel === 'wa')
    pop(
      t('Сообщение в WhatsApp|WhatsApp хабарламасы'),
      '<div class="stack">' +
        demoInfo() +
        '<pre>' +
        e(demoMessage(pending)) +
        '</pre>' +
        btn('copyOrder', ico('Copy', 17) + t('Скопировать текст|Мәтінді көшіру'), 'btn') +
        link(
          'https://wa.me/?text=' + encodeURIComponent(demoMessage(pending)),
          ico('Share2', 16) + t('Выбрать чат в WhatsApp|WhatsApp чатын таңдау'),
          'btn white',
        ) +
        btn('submitOrder', t('Принять в демо|Демода қабылдау') + ico('ArrowRight', 18), 'btn primary') +
        '</div>',
      'wademo',
    )
  else placeOrder()
}
function record(o) {
  const x = {
    ...o,
    id: db.next++,
    at: Date.now(),
    status: o.pay === 'card' ? 0 : 1,
    paid: false,
    history: [],
  }
  db.orders.unshift(x)
  return x
}
function placeOrder() {
  if (!pending || !u.cart.length || !db.config.accept || !verifyCart()) return
  if (
    pending.total !== cartBill().total ||
    JSON.stringify(pending.lines) !== JSON.stringify(u.cart) ||
    pending.mode !== u.mode ||
    !slots(db.config).includes(pending.slot)
  ) {
    pending = null
    closePop()
    go('cart')
    return toast('Проверьте корзину и время|Себет пен уақытты тексеріңіз')
  }
  let x = record(pending)
  pending = null
  u.cart = []
  u.code = ''
  checkoutState = {}
  u.group = null
  save(true)
  closePop()
  go('order/' + x.id)
}
function payDemo(o) {
  if (!o || o.status !== 0) return
  pop(
    t('Тестовая оплата|Сынақ төлемі'),
    `<div class="stack"><div class="paytest">${ico('CreditCard', 36)}<b>Food Point · №${o.id}</b><h2>${money(o.total)}</h2></div>
 ${demoInfo()}<p>${t('Выберите ответ платёжного сервиса. Банковские данные не нужны.|Төлем сервисінің жауабын таңдаңыз. Банк деректері қажет емес.')}</p>
 ${btn('payok:' + o.id, ico('Check') + t('Успешная оплата|Сәтті төлем'), 'btn primary')}
 ${btn('payno:' + o.id, t('Проверить отказ|Сәтсіз төлемді тексеру'), 'btn')}</div>`,
    'pay',
  )
}
function statusTag(o) {
  return tag(label(statusNames[o.status]), 's' + o.status)
}
function orderHistory() {
  const list = db.orders.filter((o) => o.channel !== 'pos')
  return (
    sec('Мои заказы|Тапсырыстарым') +
    (list.length
      ? '<div class="stack">' +
        list
          .map((o) =>
            link(
              '#order/' + o.id,
              '<div class="stack"><b>№' +
                o.id +
                ' · ' +
                timeText(o.slot) +
                '</b><small>' +
                o.lines.map((l) => label(l.n) + ' × ' + l.q).join(' · ') +
                '</small><div class="row">' +
                statusTag(o) +
                money(o.total) +
                '</div></div>' +
                ico('ChevronRight'),
              'panel pair',
            ),
          )
          .join('') +
        '</div>'
      : empty(
          'History',
          'Здесь появятся ваши заказы|Тапсырыстар осында сақталады',
          'История хранится в этом браузере|Осы браузерде сақталады',
          menuLink(),
        ))
  )
}
function track(id) {
  let o = order(id)
  if (!o) return orderHistory()
  return (
    sec(t('Заказ|Тапсырыс') + ' №' + o.id, statusTag(o)) +
    `<div class="columns">
 <div class="panel stack">${o.status === 0 ? '<h3>' + t('Оплата не завершена|Төлем аяқталмады') + '</h3>' + btn('pay:' + o.id, t('Оплатить в демо|Демода төлеу') + ' · ' + money(o.total), 'btn primary') : ''}
 ${o.status === 5 ? '<h3>' + t('Заказ отменён|Тапсырыс тоқтатылды') + '</h3>' : [1, 2, 3, 4].map((j) => '<div class="stage ' + (o.status >= j ? 'done' : '') + '">' + ico(o.status >= j ? 'CircleCheck' : 'Clock', 24) + label(j === 1 ? 'Заказ принят|Қабылданды' : statusNames[j]) + '</div>').join('')}
 <p>${timeText(o.slot)} · ${label(modes[o.mode])}</p>${o.address ? '<p>' + e(o.address) + '</p>' : ''}
 ${demoInfo()}${o.status < 4 && o.status > 0 ? link('kitchen.html', ico('ChefHat') + t('Проверить на кухне|Асүйде көру'), 'btn') : ''}
 ${o.status < 2 ? btn('cancel:' + o.id, t('Отменить заказ|Тапсырыстан бас тарту'), 'soft') : ''}</div>
 <aside class="panel stack"><h3>${label(payNames[o.pay])}</h3>
 ${o.paid ? tag(t('Оплачено · демо|Төленді · демо'), 's4') : o.refund ? tag(t('Возврат · демо|Қайтарылды · демо')) : ''}
 ${linesView(o.lines)}${summary(o, o.mode)}
 ${btn('repeat:' + o.id, ico('RotateCcw') + t('Повторить заказ|Қайталау'), 'btn primary')}${menuLink()}</aside></div>`
  )
}
