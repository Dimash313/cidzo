'use strict'
const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)]
const host = $('#app'),
  modal = $('#modal'),
  live = !!document.querySelector('meta[name=store-api]')
const WA = '77011307222',
  address = 'ул. Туркестанская, 2/2',
  key = 'pit4:',
  dbkey = key + 'shop'
const nf = new Intl.NumberFormat('ru-RU')
const money = (n) => nf.format(n) + ' ₸'
const esc = (t) =>
  String(t ?? '').replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m],
  )
function memory(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v))
    return true
  } catch {
    return false
  }
}
function read(k, f) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? f
  } catch {
    return f
  }
}
let db = live ? null : read(dbkey, Pizza.fresh()),
  cart = read(key + 'cart', {}),
  faves = read(key + 'fav', []),
  mode = read(key + 'mode', 'pickup')
let role = live ? 'guest' : 'demo',
  page = 'menu',
  sub = '',
  category = 'pizza',
  sortBy = 'normal',
  draft = loadDraft(),
  pending = false,
  focusBefore,
  notif,
  dialogProduct = -1,
  qty = 1
const qtySum = (c = cart) => Object.values(c).reduce((a, n) => a + n, 0)
const sum = () => Object.entries(cart).reduce((p, [i, n]) => p + db.items[i].price * n, 0)
const inventoryCache = new WeakMap()
function rest() {
  if (db.free) return db.free
  if (!inventoryCache.has(db)) inventoryCache.set(db, Pizza.available(db))
  return inventoryCache.get(db)
}
const cap = (id) => db.items[id].limit ?? Pizza.capacity(db.items[id], rest())
const df = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Almaty',
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
})
const stamp = (t) => df.format(t)
const btn = (action, text, c = '', attr = '') =>
  '<button type="button" class="' + c + '" data-do="' + action + '" ' + attr + '>' + text + '</button>'
const action = (url, text, c = '') => '<a class="' + c + '" href="#' + url + '">' + text + '</a>'
const notice = (s) => '<div class="notice">' + ic('info', 18) + '<div>' + s + '</div></div>'
const linkout = (url, text, c = '') =>
  '<a href="' + esc(url) + '" class="' + c + '" target="_blank" rel="noopener noreferrer">' + text + '</a>'
const logo = () =>
  db.settings.logo
    ? action(
        'menu',
        '<img class="customlogo" alt="Pizza i Tochka" src="' + esc(db.settings.logo) + '">',
        'brand custombrand',
      )
    : action(
        'menu',
        '<img src="media/mark.svg" width="52" height="52" alt=""><span><b>pizza</b><strong>i tochka</strong></span>',
        'brand',
      )
const img = productImage
const how = () =>
  '<div class="seg" aria-label="Способ получения">' +
  ['delivery', 'pickup']
    .map((k) =>
      btn(
        'mode:' + k,
        ic(k === 'delivery' ? 'bike' : 'shop', 18) + (k === 'delivery' ? 'Доставка' : 'Самовывоз'),
        mode === k ? 'active' : '',
        'aria-pressed="' + (mode === k) + '"',
      ),
    )
    .join('') +
  '</div>'
function toast(text) {
  const t = $('#toast')
  if (modal.open) modal.append(t)
  else document.body.append(t)
  t.textContent = translateText(text)
  t.classList.add('visible')
  clearTimeout(notif)
  notif = setTimeout(() => t.classList.remove('visible'), 3100)
}
function dialog(html, cls = '') {
  document.body.append($('#toast'))
  focusBefore = modal.open ? focusBefore : document.activeElement
  modal.className = cls
  modal.innerHTML = btn('close', ic('x'), 'round close', 'aria-label="Закрыть"') + html
  localize(modal)
  if (!modal.open) {
    history.pushState({ dialog: true, y: window.scrollY }, '', location.href)
    modal.showModal()
  }
  modal.scrollTop = 0
  document.body.classList.add('freeze')
}
function shut(pop = false) {
  document.body.append($('#toast'))
  const was = modal.open
  if (was) modal.close()
  document.body.classList.remove('freeze')
  dialogProduct = -1
  if (was && history.state?.dialog && !pop) {
    ignoreClosed = true
    history.back()
  }
  if (was && focusBefore?.isConnected) focusBefore.focus({ preventScroll: true })
}
let fromPop = false,
  ignoreClosed = false
window.addEventListener('popstate', (e) => {
  if (ignoreClosed) {
    ignoreClosed = false
    return
  }
  if (modal.open) {
    shut(true)
    return
  }
  if (e.state?.dialog) {
    history.replaceState({ y: e.state.y }, '', location.href)
    return
  }
  fromPop = true
  navigate(e.state?.y || 0)
  fromPop = false
})
modal.addEventListener('cancel', (ev) => {
  ev.preventDefault()
  shut()
})
modal.addEventListener('click', (e) => {
  if (e.target !== modal) return
  let r = modal.getBoundingClientRect()
  if (e.clientX < r.x || e.clientX > r.right || e.clientY < r.y || e.clientY > r.bottom) shut()
})
let menuY = 0
function go(path) {
  if (page === 'menu') menuY = window.scrollY
  if (modal.open) {
    shut(true)
    history.replaceState(null, '', '#' + path)
  } else if (location.hash !== '#' + path) {
    history.replaceState({ y: window.scrollY }, '', location.href)
    history.pushState(null, '', '#' + path)
  }
  navigate(path === 'menu' && page === 'cart' ? menuY : 0)
}
const priceBtnText = () => ic('bag', 21) + (qtySum() ? money(sum()) : 'Корзина') + '<i>' + qtySum() + '</i>'
function header() {
  return (
    '<header><div class="wrap head">' +
    logo() +
    '<span class="divider"></span>' +
    btn('info', ic('pin', 19) + 'Шымкент' + ic('down', 14), 'place') +
    '<nav>' +
    action('menu', 'Меню', page === 'menu' ? 'current' : '') +
    btn('info', 'Доставка и оплата') +
    action('orders', 'Мои заказы', page === 'orders' ? 'current' : '') +
    '</nav><div class="rhead">' +
    langBtn() +
    btn('mobile', ic('menu', 25), 'mobOnly round', 'aria-label="Навигация"') +
    action('cart', priceBtnText(), 'basket') +
    '</div></div></header>'
  )
}
function foot() {
  return (
    '<footer><div class="wrap foot"><div>' +
    logo() +
    '<p>Шымкент · ' +
    tr(address, 'Түркістан көшесі, 2/2') +
    '</p>' +
    phoneLink() +
    '</div><div>' +
    btn('info', 'Доставка и оплата') +
    btn('privacy', tr('Данные для заказа', 'Тапсырыс деректері')) +
    linkout('https://www.instagram.com/pizza_i_tochka_/', 'Instagram') +
    '</div><div>' +
    linkout(
      'https://yandex.kz/maps/org/pitstsa_i_tochka/230497338978/',
      tr('Как добраться', 'Картадан көру'),
      'pill outline',
    ) +
    (live ? '' : '<p>Демо · CIDZO</p>') +
    '</div></div></footer>'
  )
}
function bottom() {
  return (
    '<div class="bnav">' +
    [
      ['menu', 'pizza', 'Меню'],
      ['favorite', 'heart', 'Избранное'],
      ['orders', 'order', 'Заказы'],
      ['cart', 'bag', 'Корзина'],
    ]
      .map(([k, g, l]) =>
        action(
          k,
          ic(g, 22) +
            (k === 'cart' ? '<em ' + (qtySum() ? '' : 'hidden') + '>' + qtySum() + '</em>' : '') +
            '<span>' +
            l +
            '</span>',
          page === k || (k === 'cart' && page === 'checkout') ? 'on' : '',
        ),
      )
      .join('') +
    '</div>'
  )
}
const info = visitInfo
const hero = dine
function heat(id) {
  return id === 6 || id === 8
    ? '<small class="tag spicy">' + ic('chili', 16) + (id === 6 ? 'Острая' : 'Среднеострая') + '</small>'
    : ''
}
function heart(id) {
  return btn(
    'fav:' + id,
    ic('heart', 21),
    'heart ' + (faves.includes(id) ? 'liked' : ''),
    'aria-pressed="' + faves.includes(id) + '" aria-label="В избранное · ' + esc(nameOf(db.items[id])) + '"',
  )
}
function counter(id, n, cls = '') {
  return (
    '<div class="counter ' +
    cls +
    '">' +
    btn('less:' + id, ic('minus', 18), '', 'aria-label="Уменьшить"') +
    '<b>' +
    n +
    '</b>' +
    btn('add:' + id, ic('plus', 18), '', 'aria-label="Увеличить"') +
    '</div>'
  )
}
function quick(id) {
  if (!active()) return '<span class="sold">' + tr('Закрыто', 'Жабық') + '</span>'
  if (!cap(id)) return '<span class="sold">Нет в наличии</span>'
  return cart[id]
    ? counter(id, cart[id])
    : btn('add:' + id, ic('plus', 23), 'round add', 'aria-label="Добавить · ' + esc(db.items[id].name) + '"')
}
function product(p) {
  return (
    '<article class="product">' +
    heat(p.id) +
    heart(p.id) +
    btn(
      'detail:' + p.id,
      img(p.id) +
        '<span class="prodtitle">' +
        esc(nameOf(p)) +
        (p.weight ? '<small class="grams">' + p.weight + ' г</small>' : '') +
        '</span><span class="description">' +
        esc(descOf(p)) +
        '</span>',
      'prodinfo',
    ) +
    '<div class="buy"><strong>' +
    money(p.price) +
    '</strong><div data-q="' +
    p.id +
    '">' +
    quick(p.id) +
    '</div></div></article>'
  )
}
function menu() {
  const fav = page === 'favorite'
  const groups = [...new Set(db.items.filter((p) => p.show).map(group))]
  if (!groups.includes(category)) category = groups[0] || 'pizza'
  const items = db.items.filter((p) => p.show && (fav ? faves.includes(p.id) : group(p) === category))
  if (sortBy === 'low') items.sort((a, b) => a.price - b.price)
  if (sortBy === 'high') items.sort((a, b) => b.price - a.price)
  if (sortBy === 'mild') items.sort((a, b) => +!!heat(a.id) - +!!heat(b.id))
  return (
    (!active() ? closedHint() : '') +
    (!fav ? hero() : '') +
    '<div class="bar" id="catalog"><div class="cats">' +
    [...groups, 'heart']
      .map((k, i) =>
        btn(
          'cat:' + (k === 'heart' ? 'heart' : i),
          ic(['heart', 'pizza', 'sauce'].includes(k) ? k : 'shop', 20) + '<span>' + groupLabel(k) + '</span>',
          'pill ' + ((fav ? k === 'heart' : category === k) ? 'active' : ''),
        ),
      )
      .join('') +
    '</div>' +
    how() +
    '</div>' +
    pendingOrder() +
    '<div class="sectiontitle"><h2>' +
    groupLabel(fav ? 'heart' : category) +
    '</h2>' +
    (category === 'pizza' && !fav ? '<span class="diam">Все по 42 см</span>' : '') +
    '<label class="sort">' +
    ic('gear', 19) +
    '<span>' +
    { normal: 'Сортировка', low: 'Сначала дешевле', high: 'Сначала дороже', mild: 'Сначала неострые' }[sortBy] +
    '</span>' +
    ic('down', 15) +
    '<select id="sort" aria-label="Сортировка">' +
    [
      ['normal', 'По умолчанию'],
      ['low', 'Сначала дешевле'],
      ['high', 'Сначала дороже'],
      ['mild', 'Сначала неострые'],
    ]
      .map(
        ([v, label]) =>
          '<option value="' + v + '" ' + (v === sortBy ? 'selected' : '') + '>' + label + '</option>',
      )
      .join('') +
    '</select></label></div>' +
    (items.length
      ? '<div class="grid">' + items.map(product).join('') + '</div>'
      : empty(
          'heart',
          fav ? 'Здесь будут любимые блюда' : 'Пока пусто',
          fav ? 'Нажмите на сердечко рядом с пиццей или соусом.' : 'Выберите другую категорию.',
        )) +
    (!fav && category === 'pizza' && db.items.some((p) => p.show && group(p) === 'sauce')
      ? '<div class="sectiontitle"><h2>' +
        tr('Соусы', 'Тұздықтар') +
        '</h2></div><div class="grid dips">' +
        db.items
          .filter((p) => p.show && group(p) === 'sauce')
          .map(product)
          .join('') +
        '</div>'
      : '') +
    '<div class="disclaimer">' +
    (!live
      ? tr(
          'Демо CIDZO · Изображения и составы примерные. ',
          'Демо CIDZO · Суреттер мен құрам үлгі ретінде берілген. ',
        )
      : '') +
    tr('Заказ принимается после оплаты и проверки чека.', 'Тапсырыс төлем мен чек тексерілген соң қабылданады.') +
    '</div><div class="visit"><div><h2>' +
    tr('Загляните к нам', 'Бізге келіңіз') +
    '</h2><p>Шымкент · ' +
    tr(address, 'Түркістан көшесі, 2/2') +
    '</p><small>' +
    scheduleText() +
    '</small></div>' +
    btn('info', tr('Контакты и карта', 'Байланыс және карта') + ic('pin', 18), 'pill butter') +
    '</div>'
  )
}
function empty(icon, title, subtitle) {
  return (
    '<div class="empty">' +
    ic(icon, 42) +
    '<h2>' +
    title +
    '</h2><p>' +
    subtitle +
    '</p>' +
    action('menu', 'К меню', 'pill primary') +
    '</div>'
  )
}
function details(id) {
  const p = db.items[id]
  dialogProduct = id
  qty = 1
  dialog(
    '<div class="center">' +
      img(id, 'bigfood') +
      '<h2 id="diagTitle">' +
      esc(nameOf(p)) +
      '</h2><p>' +
      (group(p) === 'pizza' ? '42 см · ' : '') +
      (p.weight ? p.weight + ' г · ' : '') +
      esc(descOf(p)) +
      '</p></div>' +
      '<p class="muted small">' +
      (!live ? tr('Изображение и состав для примера. ', 'Сурет пен құрам үлгі ретінде берілген. ') : '') +
      tr('Состав мяса и аллергены уточняйте в пиццерии.', 'Еттің құрамы мен аллергендерді пиццериядан сұраңыз.') +
      '</p>' +
      (active() && cap(id)
        ? '<div class="line detailbtn">' +
          counter('modal', 1) +
          btn('take', 'В корзину · ' + money(p.price), 'pill primary', 'id="take"') +
          '</div>'
        : notice('Сейчас нет в наличии.')),
    'detail',
  )
}
function cartUpdate(id, n) {
  if (n > 0 && n > (cart[id] || 0) && !canBuy({ ...cart, [id]: n }))
    return toast(active() ? dealError() : tr('Приём закрыт', 'Қабылдау жабық'))
  if (n > 0) cart[id] = n
  else delete cart[id]
  memory(key + 'cart', cart)
  if (page === 'cart') {
    render()
    return
  }
  dock()
  if (!$('.basket')) return
  $('.basket').innerHTML = priceBtnText()
  const badge = $('.bnav em')
  if (badge) {
    badge.hidden = !qtySum()
    badge.textContent = qtySum()
  }
  const area = $('[data-q="' + id + '"]')
  if (area) {
    area.innerHTML = quick(id)
    localize(area)
  }
  if (n && dialogProduct === -1) {
    $('#toast').classList.remove('visible')
    $('#toast').textContent = nameOf(db.items[id]) + tr(' · в корзине ', ' · себетте ') + n
  }
}
function localQuote() {
  return canBuy(cart)
}
function side() {
  let fee = mode === 'delivery' ? db.settings.delivery : 0
  return (
    '<div class="line"><span>Блюда · ' +
    qtySum() +
    '</span><b>' +
    money(sum()) +
    '</b></div>' +
    (mode === 'delivery'
      ? '<div class="line"><span>Доставка</span><b>' +
        (fee ? money(fee) : db.settings.freeDelivery ? 'Бесплатно' : 'Уточняется') +
        '</b></div>'
      : '') +
    '<div class="line total"><span>' +
    (unknownFee() ? 'Без доставки' : 'Итого') +
    '</span><b>' +
    money(sum() + fee) +
    '</b></div>'
  )
}
const back = (to, label = 'Назад') => action(to, ic('back', 17) + label, 'back')
function basket() {
  return (
    back('menu', 'Меню') +
    pendingOrder() +
    (!active() ? closedHint() : '') +
    '<div class="sectiontitle"><h1>Корзина</h1>' +
    (qtySum() ? btn('clear', 'Очистить', 'textbtn') : '') +
    '</div>' +
    (!qtySum()
      ? empty('bag', 'Корзина пуста', 'Добавьте пиццу или соус из меню.')
      : '<div class="twocol"><section><div class="box">' +
        Object.keys(cart)
          .map((k) => {
            const p = db.items[k]
            return (
              '<div class="rowitem">' +
              img(p.id) +
              '<div><b>' +
              esc(nameOf(p)) +
              '</b><small>' +
              (group(p) === 'pizza' ? '42 см · ' : '') +
              money(p.price) +
              ' за шт.</small>' +
              (cap(p.id) < cart[k] ? '<small class="warn">Доступно ' + cap(p.id) + '</small>' : '') +
              '</div>' +
              counter(k, cart[k]) +
              '<strong>' +
              money(cart[k] * p.price) +
              '</strong>' +
              btn('remove:' + k, ic('trash', 18), 'textbtn', 'aria-label="Убрать"') +
              '</div>'
            )
          })
          .join('') +
        '</div>' +
        '<h3>Добавить соус</h3><div class="upsell">' +
        db.items
          .filter((p) => active() && group(p) === 'sauce' && cap(p.id) > 0)
          .map((p) =>
            btn(
              'add:' + p.id,
              img(p.id) +
                '<span>' +
                esc(nameOf(p)) +
                '<small>+ ' +
                money(p.price) +
                '</small></span>' +
                ic('plus', 17),
              'upsellbtn',
            ),
          )
          .join('') +
        '</div></section>' +
        '<aside class="box totals">' +
        how() +
        side() +
        notice('Заказ принимается только после оплаты и проверки чека.') +
        (localQuote()
          ? action('checkout', 'Оформить заказ ' + ic('arrow'), 'pill primary full')
          : notice('Проверьте доступность блюд.')) +
        (localQuote() && db.settings.mode === 'both'
          ? btn('fastwa', ic('chat') + 'Заказать в WhatsApp', 'pill full outline')
          : '') +
        '</aside></div>')
  )
}
const textfield = (label, name, v = '', ph = '', attr = '') =>
  '<label class="field"><span>' +
  label +
  '</span><input name="' +
  name +
  '" value="' +
  esc(v) +
  '" placeholder="' +
  esc(ph) +
  '" ' +
  attr +
  '></label>'
const radio = (v, g, title, subtitle, pay) =>
  '<label class="radio"><input type="radio" name="pay" value="' +
  v +
  '" ' +
  (pay === v ? 'checked' : '') +
  '>' +
  ic(g, 23) +
  '<span><b>' +
  title +
  '</b><small>' +
  subtitle +
  '</small></span></label>'
const policy = () => db.settings.mode
const checkout = orderForm
function payLabel() {
  const f = $('#checkout')
  if (!f) return
  const v = f.elements.pay.value
  $('#finish').innerHTML =
    v === 'wa'
      ? ic('chat') + tr('Проверить заказ', 'Тапсырысты тексеру')
      : v === 'card'
        ? tr('Перейти к оплате', 'Төлемге өту')
        : tr('Создать заявку', 'Өтінім жасау')
  $('#payhint').innerHTML = unknownFee()
    ? notice(
        tr(
          'Согласуйте стоимость доставки в WhatsApp до оплаты.',
          'Жеткізу құнын төлемге дейін WhatsApp-та келісіңіз.',
        ),
      )
    : ''
}
function makeText(data, lines, amount, fee, delivery, id) {
  return (
    (live ? '' : tr('[ДЕМО · НЕ ГОТОВИТЬ]', '[ДЕМО · ДАЙЫНДАМАҢЫЗ]') + '\n') +
    tr('Здравствуйте, Pizza i Tochka!', 'Сәлеметсіз бе, Pizza i Tochka!') +
    (id ? tr(' Заявка №', ' Өтінім №') + id : '') +
    '\n\n' +
    lines
      .map(
        (l) =>
          lineTitle(l) + (group(l) === 'pizza' ? ' 42 см' : '') + ' × ' + l.qty + ' — ' + money(l.qty * l.price),
      )
      .join('\n') +
    '\n\n' +
    (delivery
      ? tr('Доставка: ', 'Жеткізу: ') +
        data.address +
        tr('\nСтоимость доставки: ', '\nЖеткізу құны: ') +
        (fee ? money(fee) : db.settings.freeDelivery ? tr('бесплатно', 'тегін') : tr('уточнить', 'нақтылау қажет'))
      : tr('Самовывоз', 'Өзім алып кетемін')) +
    tr('\nВремя: ', '\nУақыты: ') +
    (id ? data.when : orderTime(data.minutes)) +
    '\n' +
    (delivery && !fee && !db.settings.freeDelivery
      ? tr('Без доставки: ', 'Жеткізусіз: ')
      : tr('Итого: ', 'Барлығы: ')) +
    money(amount) +
    '\n' +
    data.who +
    ' · ' +
    data.phone +
    (data.note ? tr('\nКомментарий: ', '\nЕскерту: ') + data.note : '') +
    tr('\nПодтвердите, пожалуйста, сумму и способ оплаты.', '\nСома мен төлем тәсілін растай аласыз ба?')
  )
}
let waDraft = ''
function showWA(text) {
  waDraft = text
  dialog(
    '<h2 id="diagTitle">Заказ в WhatsApp</h2><p>Проверьте текст. После оплаты приложите чек в чате.</p><pre>' +
      esc(text) +
      '</pre>' +
      (!live ? notice('Демо. Откроется чат настоящей пиццерии. Не отправляйте тестовый заказ.') : '') +
      linkout(
        'https://wa.me/' + WA + '?text=' + encodeURIComponent(text),
        ic('chat') + 'Открыть WhatsApp',
        'pill full primary',
      ) +
      btn('copy', ic('copy', 18) + 'Скопировать текст', 'pill full outline'),
  )
}
function bill(o) {
  return (
    '<div class="bill">' +
    o.lines
      .map(
        (l) =>
          '<div class="line">' +
          img(l.id, 'tiny') +
          '<span>' +
          l.qty +
          ' × ' +
          esc(lineTitle(l)) +
          '</span><b>' +
          money(l.qty * l.price) +
          '</b></div>',
      )
      .join('') +
    (o.mode === 'delivery'
      ? '<div class="line"><span>Доставка</span><b>' + (o.fee ? money(o.fee) : 'Бесплатно') + '</b></div>'
      : '') +
    '<div class="line total"><span>Итого</span><b>' +
    money(o.total) +
    '</b></div></div>'
  )
}
const stage = (o) => '<span class="status ' + o.stage + '">' + labelStage(o.stage) + '</span>'
const method = (o) => (o.mode === 'pickup' ? 'Самовывоз' : 'Доставка')
function historyView() {
  return (
    back('menu', 'Меню') +
    '<h1>Мои заказы</h1>' +
    (!db.orders.length
      ? empty('order', 'Заказов пока нет', 'Здесь появятся заказы, оформленные на сайте в этом браузере.')
      : '<div class="list">' +
        db.orders
          .map((o) =>
            action(
              'order/' + o.id,
              '<div><b>№' +
                o.id +
                ' · ' +
                method(o) +
                '</b><small>' +
                stamp(o.stamp) +
                ' · ' +
                money(o.total) +
                '</small></div>' +
                stage(o) +
                ic('next'),
              'box orderlink',
            ),
          )
          .join('') +
        '</div>')
  )
}
function detailsOrder() {
  const o = db.orders.find((v) => v.id === +sub)
  if (!o) return empty('order', 'Заказ не найден', 'Проверьте номер и браузер.')
  const seq = ['wait', 'check', 'queue', 'oven', 'ready', ...(o.mode === 'delivery' ? ['road'] : []), 'done'],
    i = seq.indexOf(o.stage)
  let controls = ''
  if (o.stage === 'wait') {
    if (o.pay === 'card') {
      controls = live
        ? '<p>Введите данные только на защищённой странице банка. После оплаты мы сверим сумму и статус.</p>' +
          btn('pay:' + o.id, 'Оплатить ' + money(o.total), 'pill full primary') +
          btn('verify:' + o.id, 'Проверить оплату', 'pill outline full')
        : '<div class="fakecard"><div class="line"><b>Тестовая карта</b>' +
          ic('card', 30) +
          '</div><strong>' +
          money(o.total) +
          '</strong><span>ДЕМО · БЕЗ СПИСАНИЯ</span></div>' +
          btn('pay:' + o.id, 'Имитировать оплату', 'pill primary full') +
          btn('decline', 'Показать отказ банка', 'greenlink') +
          '<p id="decline" class="warn" role="status"></p>'
    } else {
      controls =
        (o.history.length > 1
          ? notice(
              tr('Чек отклонён. Не переводите деньги повторно. ', 'Чек қабылданбады. Қайта ақша аудармаңыз. ') +
                esc(o.rejectReason),
            )
          : '') +
        (live
          ? '<p>Согласуйте перевод в WhatsApp и отправьте туда чек. Укажите ниже номер чека для сверки.</p>' +
            btn('proofchat:' + o.id, ic('chat') + 'Написать в WhatsApp', 'pill outline full') +
            '<form id="proof">' +
            textfield(
              'Номер отправленного чека',
              'code',
              '',
              'Номер чека',
              'required minlength="2" maxlength="100"',
            ) +
            '<button class="pill primary full">На проверку</button></form>'
          : notice(
              'В реальном заказе чек об оплате отправляется в WhatsApp. Здесь можно использовать тестовый чек.',
            ) + btn('proof:' + o.id, 'Передать тестовый чек', 'pill primary full'))
    }
    if (!o.invoice) controls += btn('cancel:' + o.id, 'Отменить заявку', 'textbtn full')
  } else if (o.stage === 'check')
    controls = notice('Заявка на проверке. После подтверждения оплаты и чека кассир передаст заказ на кухню.')
  else if (o.stage === 'done' || o.stage === 'cancel')
    controls = btn('repeat:' + o.id, 'Повторить заказ', 'pill primary full')
  return (
    back('orders', 'Мои заказы') +
    '<h1>Заказ №' +
    o.id +
    '</h1><div class="twocol"><section class="box"><div class="line">' +
    stage(o) +
    '<span class="muted">' +
    stamp(o.stamp) +
    '</span></div>' +
    controls +
    holdLine(o) +
    phoneLink() +
    (o.refunded ? notice(tr('Возвращено ', 'Қайтарылды ') + money(o.refunded)) : '') +
    (i < 0
      ? ''
      : '<ol class="track">' +
        seq
          .map(
            (s, j) =>
              '<li class="' +
              (j < i ? 'done' : i === j ? 'here' : '') +
              '">' +
              (j < i ? ic('check', 16) : '<i></i>') +
              (j === 0 && i ? 'Заявка создана' : labelStage(s)) +
              '</li>',
          )
          .join('') +
        '</ol>') +
    '</section>' +
    '<aside class="box totals"><h3>' +
    method(o) +
    '</h3><p>' +
    esc(o.address || tr(address, 'Түркістан көшесі, 2/2')) +
    '<br>' +
    esc(translateText(o.when)) +
    '</p>' +
    bill(o) +
    '<small>' +
    (o.pay === 'card' ? 'Карта' : 'Перевод') +
    ' · ' +
    (o.paid ? 'Оплачено' : 'Нет подтверждения') +
    '</small>' +
    (o.note ? '<p>' + esc(o.note) + '</p>' : '') +
    '</aside></div>'
  )
}
async function api(body, short = false) {
  const r = await fetch('api/state' + (short ? '?rev=' + db.rev + '&role=' + encodeURIComponent(role) : ''), {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: body ? JSON.stringify(body) : null,
  })
  const d = await r.json()
  if (!r.ok) throw Error(d.error || 'Не удалось получить данные')
  return d
}
function receive(d) {
  db = d.state
  role = d.role || role
  shiftUpdated()
}
async function mutate(a) {
  if (live) {
    let d = await api(a)
    receive(d)
    return d.id
  }
  const task = () => {
    const state = read(dbkey, db)
    if (a.type === 'new' && a.rev !== undefined && state.rev !== a.rev)
      throw Error('Меню обновилось. Проверьте сумму.')
    const out = Pizza.apply(state, a)
    if (!memory(dbkey, out.state)) throw Error('Браузер не сохранил данные. Разрешите хранение данных сайта.')
    db = out.state
    shiftUpdated()
    return out.id
  }
  return navigator.locks ? await navigator.locks.request(dbkey, task) : task()
}
function render() {
  const staffMode = page === 'team'
  document.documentElement.lang = kk && !staffMode ? 'kk' : 'ru'
  document.body.classList.remove('docked')
  for (const k of Object.keys(cart)) if (!db.items[k]) delete cart[k]
  document.body.classList.toggle('staff', staffMode)
  document.body.classList.toggle('home', page === 'menu')
  if (staffMode) {
    host.innerHTML = teamView()
    runSearch()
    updateTimers()
    const active = $('.teamnav .chosen')
    if (active && window.innerWidth <= 1010) active.parentElement.scrollLeft = active.offsetLeft - 80
  } else {
    const draw =
      { menu, favorite: menu, cart: basket, checkout, orders: historyView, order: detailsOrder }[page] || menu
    const main = $('main.wrap:not(.login)')
    if (main && $('.head') && $('header').dataset.rev === String(db.rev)) {
      main.innerHTML = draw()
      $$('header nav a').forEach((a) => a.classList.toggle('current', a.hash === '#' + page))
      $('.basket').innerHTML = priceBtnText()
      $('.bnav').outerHTML = bottom()
    } else host.innerHTML = header() + '<main class="wrap">' + draw() + '</main>' + foot() + bottom()
    $('header').dataset.rev = db.rev
    payLabel()
    localize(host)
    dock()
  }
  document.title =
    kk && !staffMode
      ? {
          menu: 'Мәзір',
          favorite: 'Таңдаулы',
          order: 'Тапсырыс',
          cart: 'Себет',
          orders: 'Тапсырыстар',
          checkout: 'Тапсырыс беру',
        }[page] + ' · Pizza i Tochka'
      : ({
          menu: 'Меню',
          team: 'Команда',
          favorite: 'Избранное',
          order: 'Заказ',
          cart: 'Корзина',
          orders: 'Мои заказы',
          checkout: 'Оформление',
        }[page] || 'Пицца 42 см') + ' · Pizza i Tochka'
}
function navigate(y = 0) {
  $('#toast').classList.remove('visible')
  shut(true)
  const path = location.hash.slice(1).split('/')
  page = ['menu', 'favorite', 'cart', 'checkout', 'order', 'orders', 'team'].includes(path[0]) ? path[0] : 'menu'
  sub = path[1] || ''
  render()
  window.scrollTo(0, Number(y) || 0)
  if (!y && !fromPop) {
    const main = $('main')
    main?.setAttribute('tabindex', '-1')
    if (document.activeElement === document.body && main) main.focus({ preventScroll: true })
  }
  if (live && page === 'order' && db.orders.some((o) => o.id === +sub && o.invoice && !o.paid))
    run(() => checkCard(+sub, true))
}
async function checkCard(id, silent) {
  try {
    await mutate({ type: 'verify', id })
    render()
    toast('Оплата подтверждена банком')
  } catch (e) {
    if (!silent) throw e
  }
}
async function run(fn) {
  if (pending) return
  try {
    pending = true
    await fn()
  } catch (err) {
    toast(err.message || 'Ошибка. Попробуйте ещё раз.')
  } finally {
    pending = false
  }
}
function refreshDraft() {
  saveForm()
}
async function dispatch(cmd) {
  const [act, raw] = cmd.split(':'),
    id = +raw
  switch (act) {
    case 'lang':
      saveForm()
      kk = !kk
      {
        const url = new URL(location)
        url.searchParams.set('lang', kk ? 'kk' : 'ru')
        history.replaceState(history.state, '', url.href)
      }
      memory('pit:lang', kk ? 'kk' : 'ru')
      host.replaceChildren()
      render()
      break
    case 'select':
      category = 'pizza'
      render()
      $('#catalog')?.scrollIntoView()
      $('#catalog button')?.focus({ preventScroll: true })
      break
    case 'privacy':
      modalPrivacy()
      break
    case 'wipe':
      setDraft({})
      shut()
      render()
      break
    case 'close':
      shut()
      break
    case 'mobile':
      dialog(
        '<h2 id="diagTitle">Pizza i Tochka</h2><div class="mobilemenu">' +
          btn('info', ic('pin') + 'Шымкент · ' + address) +
          btn('info', ic('bike') + 'Доставка и оплата') +
          action('orders', ic('order') + 'Мои заказы') +
          btn('privacy', tr('Данные для заказа', 'Тапсырыс деректері')) +
          '</div>',
      )
      break
    case 'info':
      info()
      break
    case 'cat':
      if (raw === 'heart') return go('favorite')
      category = [...new Set(db.items.filter((p) => p.show).map(group))][id] || 'pizza'
      if (page !== 'menu') return go('menu')
      render()
      if (window.scrollY > $('#catalog').offsetTop - 80) $('#catalog').scrollIntoView()
      break
    case 'mode':
      refreshDraft()
      mode = raw
      memory(key + 'mode', mode)
      render()
      break
    case 'fav':
      faves = faves.includes(id) ? faves.filter((x) => x !== id) : [...faves, id]
      memory(key + 'fav', faves)
      if (page === 'favorite') render()
      else $('[data-do="fav:' + id + '"]').outerHTML = heart(id)
      toast(faves.includes(id) ? 'Добавлено в избранное' : 'Убрано из избранного')
      break
    case 'detail':
      details(id)
      break
    case 'add':
    case 'less': {
      const diff = act === 'add' ? 1 : -1
      if (raw === 'modal') {
        qty = Math.min(99, Math.max(1, qty + diff))
        $('dialog .counter b').textContent = qty
        $('#take').textContent = tr('В корзину · ', 'Себетке · ') + money(qty * db.items[dialogProduct].price)
      } else cartUpdate(id, (cart[id] || 0) + diff)
      break
    }
    case 'take': {
      const i = dialogProduct
      if (!canBuy({ ...cart, [i]: (cart[i] || 0) + qty })) return toast(dealError())
      shut()
      cartUpdate(i, (cart[i] || 0) + qty)
      break
    }
    case 'remove':
      cartUpdate(id, 0)
      break
    case 'clear':
      if (confirm(tr('Очистить корзину?', 'Себетті тазалайсыз ба?'))) {
        setDraft({})
        cart = {}
        memory(key + 'cart', cart)
        render()
      }
      break
    case 'fastwa':
      draft.pay = 'wa'
      go('checkout')
      break
    case 'autofill':
      if (live) return
      refreshDraft()
      setDraft({
        ...draft,
        who: tr('Тестовый гость', 'Сынақ қонағы'),
        phone: '+7 700 000 00 00',
        address: tr('Учебный адрес, дом 1', 'Сынақ мекенжайы, 1-үй'),
      })
      render()
      break
    case 'pay':
      if (live) {
        const d = await api({ type: 'pay', id })
        location.assign(d.url)
        return
      }
      await mutate({ type: 'bank', id, code: 'DEMO-' + id })
      render()
      break
    case 'decline':
      $('#decline').textContent = 'Банк отклонил тестовую оплату. Деньги не списаны. Можно повторить.'
      localize($('#decline'))
      break
    case 'proofchat': {
      const o = db.orders.find((o) => o.id === id)
      showWA(makeText(o, o.lines, o.total, o.fee, o.mode === 'delivery', o.id))
      break
    }
    case 'verify':
      await checkCard(id, false)
      break
    case 'proof':
      await mutate({ type: 'proof', id, code: 'TEST-' + id })
      render()
      break
    case 'cancel':
      if (confirm(tr('Отменить заявку?', 'Өтінімнен бас тартасыз ба?'))) {
        await mutate({ type: 'cancel', id })
        render()
      }
      break
    case 'repeat': {
      const o = db.orders.find((o) => o.id === id)
      for (const line of o.lines)
        if (cap(line.id)) cart[line.id] = Math.min((cart[line.id] || 0) + line.qty, cap(line.id))
      memory(key + 'cart', cart)
      go('cart')
      break
    }
    case 'copy':
      try {
        await navigator.clipboard.writeText(waDraft)
        toast('Текст скопирован')
      } catch {
        const r = document.createRange()
        r.selectNodeContents($('dialog pre'))
        const s = getSelection()
        s.removeAllRanges()
        s.addRange(r)
        toast('Выделено для копирования')
      }
      break
    default:
      await teamAction(act, raw)
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]')
  if (b) {
    e.preventDefault()
    const a = b.dataset.do,
      old = page,
      activeButton = document.activeElement === b
    run(async () => {
      await dispatch(a)
      if (!modal.open && activeButton && old === page && !b.isConnected && a !== 'select') {
        const fallback = a.startsWith('less:') ? 'add:' + a.split(':')[1] : null
        const target =
          $$('[data-do]').find((el) => el.dataset.do === a && el.offsetWidth) ||
          $$('[data-do]').find((el) => el.dataset.do === fallback && el.offsetWidth)
        ;(target || $('#app main button') || $('main'))?.focus({ preventScroll: true })
      }
    })
    return
  }
  const a = e.target.closest('a[href^="#"]')
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault()
    saveForm()
    go(a.hash.slice(1))
  }
})
document.addEventListener('change', (e) => {
  if (e.target.closest('#checkout')) saveForm()
  if (e.target.id === 'sort') {
    sortBy = e.target.value
    render()
    $('#sort').focus({ preventScroll: true })
  }
  if (e.target.name === 'pay') payLabel()
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  const f = e.target,
    d = Object.fromEntries(new FormData(f))
  run(async () => {
    if (f.getAttribute('id') === 'checkout') {
      saveForm()
      if (!checkFields(f, d)) return
      d.minutes = +d.minutes
      d.when = orderTime(d.minutes)
      if (!localQuote()) throw Error(active() ? dealError() : tr('Приём закрыт', 'Қабылдау жабық'))
      const fee = mode === 'delivery' ? db.settings.delivery : 0,
        total = sum() + fee
      if (d.pay !== 'wa' && unknownFee()) throw Error(tr('Согласуйте доставку', 'Жеткізу құнын нақтылаңыз'))
      if (d.pay === 'wa') {
        const lines = Object.entries(cart).map(([k, n]) => ({ ...db.items[k], qty: n }))
        if (live) {
          const newer = await api()
          if (
            newer.state.rev !== db.rev &&
            (!Pizza.openAt(newer.state.settings) ||
              JSON.stringify(newer.state.settings) !== JSON.stringify(db.settings) ||
              lines.some((l) => {
                const v = newer.state.items[l.id]
                return !v?.show || v.name !== l.name || v.price !== l.price || v.limit < l.qty
              }))
          ) {
            receive(newer)
            render()
            throw Error(tr('Меню обновилось, проверьте итог.', 'Мәзір жаңарды. Соманы тексеріңіз.'))
          }
          receive(newer)
          if (!canBuy(cart)) throw Error(dealError())
        } else {
          const newer = read(dbkey, db)
          if (newer.rev !== db.rev) {
            db = newer
            render()
            throw Error(tr('Меню обновилось. Проверьте сумму.', 'Мәзір жаңарды. Соманы тексеріңіз.'))
          }
          Pizza.quote(db, cart, mode)
        }
        showWA(makeText(d, lines, total, fee, mode === 'delivery'))
        return
      }
      const id = await mutate({
        ...d,
        type: 'new',
        cart,
        mode,
        total,
        rev: db.rev,
        token: live ? crypto.randomUUID() : '',
      })
      setDraft({})
      cart = {}
      memory(key + 'cart', cart)
      history.replaceState({}, '', '#order/' + id)
      navigate()
    } else if (f.getAttribute('id') === 'proof') {
      await mutate({ type: 'proof', id: +sub, code: d.code })
      render()
    } else await teamSubmit(f, d)
  })
})
let lastOpen,
  scheduledChange = false
async function poll() {
  if (document.hidden || modal.open || pending || !db || page === 'checkout' || $('form:focus-within')) return
  try {
    if (
      !live &&
      !scheduledChange &&
      active() === lastOpen &&
      !db.orders.some((o) => o.stage === 'wait' && Date.now() >= o.until)
    )
      return
    scheduledChange = false
    const orig = page
    const origRev = db.rev
    const d = live ? await api(null, true) : { state: read(dbkey, db) }
    if (origRev !== db.rev) return
    if (d.unchanged) {
      if (lastOpen !== active()) {
        lastOpen = active()
        render()
      }
      return
    }
    if (!live && Pizza.expire(d.state)) memory(dbkey, d.state)
    if (orig !== page || $('form:focus-within')) return
    if (
      !pending &&
      !modal.open &&
      page !== 'checkout' &&
      (db.rev !== d.state.rev || (d.role && role !== d.role) || lastOpen !== Pizza.openAt(d.state.settings))
    ) {
      receive(d)
      lastOpen = active()
      render()
    }
  } catch {}
}
async function boot() {
  if (live) {
    try {
      receive(await api())
    } catch {
      host.innerHTML = '<main class="wrap"><h2>Не удалось загрузить меню</h2><a href="">Обновить</a></main>'
      return
    }
  }
  history.scrollRestoration = 'manual'
  if (!live && Pizza.expire(db)) memory(dbkey, db)
  lastOpen = active()
  window.addEventListener('storage', (e) => {
    if (!live && e.key === dbkey) {
      scheduledChange = true
      poll()
    }
  })
  document.addEventListener('visibilitychange', poll)
  setInterval(poll, 4500)
  setInterval(updateTimers, 15000)
  shiftUpdated()
  navigate()
}
document.addEventListener('DOMContentLoaded', boot)
