'use strict'
const $ = (s) => document.querySelector(s)
const storage = 'balgyntamaq-tekeli-demo-1'
function read() {
  try {
    return JSON.parse(localStorage.getItem(storage)) || {}
  } catch {
    return {}
  }
}
const state = { cart: [], likes: [], lang: 1, mode: 0, ...read() }
const options = new URLSearchParams(location.search)
if (['ru', 'kk'].includes(options.get('lang'))) state.lang = Number(options.get('lang') === 'kk')
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(state))
  } catch {}
}
let slide = 0,
  category = 0,
  query = '',
  view = 'home',
  draft = [],
  di = 0,
  edit = -1,
  form = { address: '', note: '', time: '' },
  notifyTimer
const t = (v) => v?.split('|')[state.lang] ?? v?.split('|')[0] ?? ''
const money = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  )
function ic(k, s = 21, fill = false) {
  return (
    '<svg aria-hidden="true" width="' +
    s +
    '" height="' +
    s +
    '" viewBox="0 0 24 24" fill="' +
    (fill ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    art[k] +
    '</svg>'
  )
}
function b(cmd, html, cl = '', a = '', more = '') {
  return (
    '<button type="button" class="' +
    cl +
    '" data-a="' +
    cmd +
    '" ' +
    (a ? 'aria-label="' + esc(t(a)) + '"' : '') +
    ' ' +
    more +
    '>' +
    html +
    '</button>'
  )
}
function img(id, cl = '', a = '') {
  return '<img decoding="async" class="' + cl + '" src="assets/' + id + '.webp" alt="' + esc(t(a)) + '">'
}
const brand = () =>
  '<img class="logo" src="assets/logo.jpg" alt=""><span>Balgyntamaq<small>' +
  t('Текели|Текелі') +
  ' <i></i> ' +
  t('Демо|Демо') +
  '</small></span>'
const qty = () => state.cart.reduce((a, l) => a + l.q, 0)
const price = (l) => {
  let f = dishes[l.id]
  return (
    (f.variants ? f.variants[l.v][l.size + 1] : f.p) +
    l.extras.reduce((s, j) => s + toppings[j][l.size + 1], 0)
  )
}
const total = (list = state.cart) => list.reduce((a, l) => a + price(l) * l.q, 0)
const addr = () => t('Текели, Тәуелсіздік, 12|Текелі, Тәуелсіздік көшесі, 12')
const count = () => (qty() ? '<span class="bcount">' + qty() + '</span>' : '')
const language = () =>
  b('lang', ic('Globe', 17) + (state.lang ? 'RU' : 'ҚАЗ'), 'lang', state.lang ? 'На русском' : 'Қазақша')
function chrome() {
  document.documentElement.lang = state.lang ? 'kk' : 'ru'
  document.title = t('Balgyntamaq · Текели — Демоменю|Balgyntamaq · Текелі — Демо мәзір')
  $('#header').innerHTML =
    '<div class="wrap head">' +
    b('home', brand(), 'brand') +
    b('info', ic('MapPin', 19) + 'Тәуелсіздік, 12' + ic('ChevronDown', 14), 'place') +
    '<span class="hours">' +
    ic('Clock', 18) +
    '10:00–22:00</span><div class="space"></div>' +
    language() +
    b(
      'fav',
      ic('Heart', 21, category === -1),
      'round heart desktop' + (category === -1 ? ' liked' : ''),
      'Избранное|Таңдаулылар',
    ) +
    b(
      'cart',
      ic('ShoppingBag', 21) + t('Корзина|Себет') + (qty() ? '<b>' + money(total()) + '</b>' : ''),
      'pill dark headbag desktop',
    ) +
    b('info', ic('Info', 21), 'round mobile', 'О кафе|Кафе туралы') +
    '</div>'
  $('#nav').innerHTML = [
    ['menu', 'Grid2x2', 'Меню|Мәзір'],
    ['fav', 'Heart', 'Избранное|Таңдаулы'],
    ['cart', 'ShoppingBag', qty() ? money(total()) : 'Корзина|Себет'],
    ['info', 'MapPin', 'О кафе|Мекенжай'],
  ]
    .map(([cmd, icon, n], i) =>
      b(
        cmd,
        '<span>' + ic(icon, 22) + (i === 2 ? count() : '') + '</span>' + t(n),
        'dock ' + (i === (category === -1 ? 1 : 0) ? 'sel' : '') + (i === 2 && qty() ? ' full' : ''),
      ),
    )
    .join('')
  $('#footer').innerHTML =
    '<div class="wrap bottom">' +
    b('info', ic('MapPin', 18) + addr() + ' · 10:00–22:00', 'bottomAddr') +
    '<span>' +
    '' +
    '</span></div>'
  $('#footer span').textContent = t(
    'Демо от CIDZO. Фото и цены для примера. Заказы не отправляются.|CIDZO демосы. Суреттер мен бағалар үлгі ретінде берілген. Тапсырыс жіберілмейді.',
  )
}
function hero() {
  const [pic, mark, line1, line2, action, id] = slides[slide],
    dual = id === 'both'
  $('#hero').className = 'hero h' + slide
  $('#hero').innerHTML =
    img(pic, 'cover') +
    '<div class="coverlay"></div>' +
    '<div class="promotext"><span class="kicker">' +
    ic(['Flame', 'Sparkles', 'UsersRound'][slide], 19) +
    t(mark) +
    '</span>' +
    '<h1><span>' +
    t(line1) +
    '</span><br><strong>' +
    t(line2) +
    '</strong></h1>' +
    b(
      dual ? 'cat:7' : 'dish:' + id,
      t(action) + (dual ? '' : '<i></i>' + money(dishes[id].p)) + ic('ArrowRight', 20),
      'pill offer',
    ) +
    '</div>' +
    '<svg viewBox="0 0 94 91" class="rays" fill="none" aria-hidden="true"><path d="M39 78 6 72q-6-6 1-8l31 8m12-15L20 28q-3-8 5-6l30 31M74 44 65 8q4-10 8-3l6 39" fill="currentColor"/></svg>' +
    '<div class="dots">' +
    slides
      .map((s, i) => b('slide:' + i, '<i></i>', i === slide ? 'on' : '', t(s[1]) + ' ' + (i + 1)))
      .join('') +
    '</div>' +
    '<div class="arrows">' +
    b('prev', ic('ChevronLeft', 22), '', 'Предыдущий|Алдыңғы') +
    b('next', ic('ChevronRight', 22), '', 'Следующий|Келесі') +
    '</div>'
}
function modeSwitch() {
  return (
    '<div class="mode">' +
    [
      ['Bike', 'Доставка|Жеткізу'],
      ['Store', 'Самовывоз|Алып кету'],
    ]
      .map(([k, s], i) =>
        b(
          'mode:' + i,
          ic(k, 17) + t(s),
          state.mode === i ? 'selected' : '',
          '',
          'aria-pressed="' + (state.mode === i) + '"',
        ),
      )
      .join('') +
    '</div>'
  )
}
function controls() {
  $('#controls').innerHTML =
    '<div class="toolbar"><h2>' +
    t(category === -1 ? 'Избранное|Таңдаулы' : 'Меню|Мәзір') +
    '</h2>' +
    modeSwitch() +
    '<div class="space"></div><div class="search">' +
    ic('Search', 19) +
    '<input id="q" type="search" value="' +
    esc(query) +
    '" placeholder="' +
    t('Найти блюдо|Тағам іздеу') +
    '" aria-label="' +
    t('Поиск|Іздеу') +
    '"></div>' +
    b('search', ic('Search', 21), 'round mobile ' + (query ? 'queryon' : ''), 'Поиск|Іздеу') +
    '</div>' +
    '<div class="chips">' +
    cats
      .map(([title, key], i) =>
        b(
          'cat:' + i,
          (i ? img(key) : ic(key, 18)) + t(title),
          category === i ? 'active' : '',
          '',
          'aria-pressed="' + (category === i) + '"',
        ),
      )
      .join('') +
    '</div>'
  if (category === -1) $('.toolbar h2').classList.add('long')
  if (category > 0) {
    const ch = $('.chips'),
      act = $('.chips .active')
    ch.scrollLeft = act.offsetLeft - ch.offsetLeft - 12
  }
  if (query) $('.toolbar').classList.add('searching')
}
function visible() {
  const q = query.toLowerCase().trim()
  return foods.filter(
    (f) =>
      (category === 0 ||
        f.c === category ||
        (category === 7 && [2, 3].includes(f.c)) ||
        (category === -1 && state.likes.includes(f.id))) &&
      [f.n, f.d, cats[f.c][0], ...(f.variants || []).map((e) => e[0])].join(' ').toLowerCase().includes(q),
  )
}
function heart(f) {
  const on = state.likes.includes(f.id)
  return b(
    'like:' + f.id,
    ic('Heart', 21, on),
    'round like' + (on ? ' liked' : ''),
    t(on ? 'Из избранного|Таңдаулыдан алу' : 'В избранное|Таңдаулыға қосу') + ' · ' + t(f.n),
    'aria-pressed="' + on + '"',
  )
}
function showCards() {
  const fds = visible()
  $('#results').innerHTML =
    (category === 7
      ? '<div class="collection">' +
        t('Пицца и роллы|Пицца мен ролдар') +
        b('cat:0', ic('X', 18), '', 'Сбросить|Тазалау') +
        '</div>'
      : '') +
    (fds.length
      ? '<div class="grid">' +
        fds
          .map((f) => {
            const units = state.cart.filter((l) => l.id === f.id).reduce((a, l) => a + l.q, 0)
            return (
              '<article>' +
              b(
                'dish:' + f.id,
                (f.badge ? '<span class="tag">' + ic('Flame', 14) + t(f.badge) + '</span>' : '') +
                  '<span class="photo">' +
                  img(f.id, '', f.n) +
                  '</span>' +
                  '<span class="itemtitle">' +
                  t(f.n) +
                  '</span><span class="desc">' +
                  (f.w ? t(f.w) + ' · ' : '') +
                  t(f.d) +
                  '</span>' +
                  '<span class="cost"><strong>' +
                  (state.lang === 0 && f.c === 1 && f.id !== 'fried' ? 'от ' : '') +
                  money(f.p) +
                  (state.lang === 1 && f.id === 'turkey'
                    ? ' бастап'
                    : state.lang === 1 && f.id === 'mix'
                      ? ' бастап'
                      : '') +
                  '</strong><span class="plus">' +
                  (units ? '<b>' + units + '</b>' : '') +
                  ic('Plus', 21) +
                  '</span></span>',
                'product',
              ) +
              heart(f) +
              '</article>'
            )
          })
          .join('') +
        '</div>'
      : '<div class="empty">' +
        ic(category === -1 && !query ? 'Heart' : 'Search', 38) +
        '<h3>' +
        t(
          category === -1 && !query
            ? 'Здесь будут любимые блюда|Таңдаулы тағамдарыңыз осында болады'
            : 'Блюд не найдено|Тағам табылмады',
        ) +
        '</h3>' +
        b('cat:0', t('Всё меню|Барлық мәзір'), 'pill dark') +
        '</div>')
}
function render() {
  chrome()
  hero()
  controls()
  showCards()
}
function notify(s) {
  clearTimeout(notifyTimer)
  const el = $('#toast')
  el.textContent = t(s)
  el.classList.add('up')
  notifyTimer = setTimeout(() => el.classList.remove('up'), 2100)
}
const modal = $('#sheet')
function sheet(type, title, html, foot = '', back = '') {
  view = type
  const same = modal.open && modal.dataset.type === type
  const scroll = same ? $('.inside').scrollTop : 0
  modal.className = 'sheet ' + type
  modal.dataset.type = type
  modal.innerHTML =
    '<div class="topline">' +
    (back ? b(back, ic('ArrowLeft'), 'round', 'Назад|Артқа') : '') +
    '<h2 id="title">' +
    t(title) +
    '</h2>' +
    b('close', ic('X'), 'round', 'Закрыть|Жабу') +
    '</div><div class="inside">' +
    html +
    '</div>' +
    (foot ? '<div class="actions">' + foot + '</div>' : '')
  if (!modal.open) {
    modal.showModal()
    document.body.classList.add('locked')
  }
  $('.inside').scrollTop = scroll
}
function closePanel() {
  modal.close()
  view = 'home'
  document.body.classList.remove('locked')
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  closePanel()
})
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closePanel()
  }
})
function fresh(id) {
  return { id, size: 0, v: id === 'fried' ? 1 : 0, extras: [], prefs: [], note: '', q: 1 }
}
function dishName(l) {
  const f = dishes[l.id]
  return f.id === 'fried' && l.v !== 1 ? t('Куриный донер|Тауық дөнері') : t(f.n)
}
function lineDetails(l) {
  const f = dishes[l.id],
    details = []
  if (f.variants) {
    if (f.id !== 'fried' || l.v !== 1) details.push(t(f.variants[l.v][0]))
    details.push(l.size ? '×1,5' : t('Стандарт|Стандарт'))
  } else if (f.w) details.push(t(f.w))
  l.extras.forEach((j) => details.push('+' + t(toppings[j][0])))
  l.prefs.forEach((j) => details.push(t(choices[f.c][j])))
  if (l.note.trim()) details.push(l.note.trim())
  return details.join(' · ')
}
function toggle(list, v) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v].sort()
}
function openFood(id, index = -1) {
  edit = index
  di = 0
  draft = [edit < 0 ? fresh(id) : structuredCopy(state.cart[edit])]
  editor()
}
function structuredCopy(a) {
  return JSON.parse(JSON.stringify(a))
}
function step(cmd, q) {
  return (
    '<div class="step">' +
    b(cmd + ':-1', ic('Minus', 17), '', 'Уменьшить|Азайту', q === 1 && cmd === 'qty' ? 'disabled' : '') +
    '<b>' +
    q +
    '</b>' +
    b(cmd + ':1', ic('Plus', 17), '', 'Добавить|Қосу', q >= 30 ? 'disabled' : '') +
    '</div>'
  )
}
function editor() {
  const l = draft[di],
    f = dishes[l.id],
    doner = f.c === 1,
    multi = doner && edit < 0
  let html =
    '<div class="intro">' +
    img(f.id) +
    '<div><h3>' +
    dishName(l) +
    '</h3><p>' +
    t(f.id === 'fried' && l.v === 3 ? 'Айсберг, лук, горчичный соус|Айсберг, пияз, қыша тұздығы' : f.d) +
    '</p><b>' +
    money(price(l)) +
    (f.w ? ' · ' + t(f.w) : '') +
    '</b></div></div>'
  if (multi) {
    html +=
      '<div class="units">' +
      draft
        .map((_, i) =>
          b('unit:' + i, state.lang ? i + 1 + '-дөнер' : 'Донер ' + (i + 1), di === i ? 'current' : ''),
        )
        .join('') +
      (draft.length < 8 ? b('another', ic('Plus', 16) + t('Ещё донер|Тағы дөнер'), 'more') : '') +
      '</div>'
    if (draft.length > 1)
      html +=
        '<div class="splitnote">' +
        t('У каждого донера свои настройки|Әр дөнерді бөлек таңдаңыз') +
        b('delunit', ic('Trash2', 16) + t('Убрать|Өшіру'), 'removeUnit') +
        '</div>'
  }
  if (doner) {
    html +=
      '<div class="pair"><label>' +
      t('Вариант|Түрі') +
      '<select id="variant">' +
      f.variants
        .map(
          ([v], j) => '<option value="' + j + '" ' + (l.v === j ? 'selected' : '') + '>' + t(v) + '</option>',
        )
        .join('') +
      '</select></label><div><h4>' +
      t('Порция|Порция') +
      '</h4><div class="portions">' +
      [0, 1].map((k) => b('size:' + k, k ? '×1,5' : '×1', k === l.size ? 'current' : '')).join('') +
      '</div></div></div>'
  }
  html +=
    '<h4>' +
    t('Пожелания|Қалауыңыз') +
    '</h4><div class="opts">' +
    choices[f.c]
      .map((s, j) =>
        b(
          'pref:' + j,
          (l.prefs.includes(j) ? ic('Check', 16) : '') + t(s),
          l.prefs.includes(j) ? 'chosen' : '',
          '',
          'aria-pressed="' + l.prefs.includes(j) + '"',
        ),
      )
      .join('') +
    '</div>'
  if (f.id === 'fried') {
    html +=
      '<h4>' +
      t('Добавить|Қосымша') +
      '</h4><div class="opts">' +
      toppings
        .map(([n, ...p], j) =>
          j === 2 && l.v === 1
            ? ''
            : b(
                'extra:' + j,
                (l.extras.includes(j) ? ic('Check', 16) : '') + t(n) + ' +' + money(p[l.size]),
                l.extras.includes(j) ? 'chosen' : '',
              ),
        )
        .join('') +
      '</div>'
  }
  html +=
    '<label class="notebox"><input type="text" autocomplete="off" maxlength="110" id="wish" value="' +
    esc(l.note) +
    '" placeholder="' +
    t('Другое пожелание к блюду|Басқа өтінішіңіз') +
    '" aria-label="' +
    t('Пожелание к блюду|Тағамға қатысты өтініш') +
    '"></label>'
  const footer =
    (draft.length === 1 ? step('qty', l.q) : '') +
    b(
      'commit',
      t(
        edit >= 0
          ? 'Сохранить|Сақтау'
          : draft.length > 1
            ? 'В корзину (' + draft.length + ')|Себетке (' + draft.length + ')'
            : 'В корзину|Себетке',
      ) +
        ' · ' +
        money(total(draft)),
      'pill yellow grow',
    )
  sheet(
    'editor',
    f.id === 'fried' ? 'Куриный донер|Тауық дөнері' : f.n,
    html,
    footer,
    edit >= 0 ? 'cart' : '',
  )
  if (multi) {
    const rail = $('.units'),
      chosen = $('.units .current')
    rail.scrollLeft = chosen.offsetLeft - 65
    if (di === draft.length - 1) rail.scrollLeft = rail.scrollWidth
  }
}
function cart() {
  if (!qty()) {
    sheet(
      'cart',
      'Корзина|Себет',
      '<div class="empty">' +
        ic('ShoppingBag', 42) +
        '<h3>' +
        t('Корзина пока пуста|Себет әзірге бос') +
        '</h3>' +
        b('menu', t('Выбрать блюда|Тағам таңдау'), 'pill yellow') +
        '</div>',
    )
    return
  }
  let h = state.cart
    .map(
      (l, i) =>
        '<div class="line">' +
        img(l.id) +
        '<div class="grow"><div class="between"><strong>' +
        dishName(l) +
        '</strong><b>' +
        money(price(l) * l.q) +
        '</b></div><p>' +
        esc(lineDetails(l)) +
        '</p><div class="row">' +
        step('line:' + i, l.q) +
        b('edit:' + i, ic('Pencil', 15) + t('Изменить|Өзгерту'), 'edit') +
        '<div class="space"></div>' +
        b('delete:' + i, ic('Trash2', 17), 'trash', 'Удалить|Өшіру') +
        '</div></div></div>',
    )
    .join('')
  h +=
    '<div class="row addbar">' +
    b('menu', ic('Plus', 16) + t('К меню|Мәзірге'), 'textbtn') +
    b('dish:fried', ic('Plus', 16) + t('Ещё донер|Тағы дөнер'), 'textbtn') +
    '</div>'
  h +=
    '<h4>' +
    t('Как получить заказ?|Тапсырысты қалай аласыз?') +
    '</h4>' +
    modeSwitch() +
    '<p class="fine">' +
    (state.mode
      ? addr()
      : t('По Текели. Стоимость доставки уточнит кафе.|Текелі ішінде. Жеткізу ақысын кафе нақтылайды.')) +
    '</p>' +
    '<div class="between sum">' +
    t('Сумма за блюда|Тағамдар сомасы') +
    '<strong>' +
    money(total()) +
    '</strong></div>'
  sheet(
    'cart',
    'Корзина|Себет',
    h,
    b('checkout', t('К оформлению|Рәсімдеу') + ic('ArrowRight', 21), 'pill yellow grow'),
  )
}
function field(id, label, ph, limit = 130) {
  return (
    '<label>' +
    t(label) +
    '<input type="text" autocomplete="off" data-field="' +
    id +
    '" maxlength="' +
    limit +
    '" placeholder="' +
    t(ph) +
    '" value="' +
    esc(form[id]) +
    '"></label>'
  )
}
function checkout() {
  let h =
    '<div class="demo">' +
    ic('Info', 20) +
    '<span>' +
    t(
      'Тестовый заказ. Используйте вымышленные данные. В кафе ничего не уйдёт.|Сынақ тапсырысы. Ойдан шығарылған деректерді қолданыңыз. Кафеге ештеңе жіберілмейді.',
    ) +
    '</span></div>' +
    modeSwitch()
  if (!state.mode)
    h +=
      field(
        'address',
        'Адрес доставки в Текели|Текелідегі жеткізу мекенжайы',
        'Улица, дом, квартира|Көше, үй, пәтер',
      ) +
      '<div class="row">' +
      b('sample', ic('MapPin', 15) + t('Подставить пример|Үлгі мекенжайды қою'), 'textbtn') +
      '</div>'
  else h += '<div class="pickup">' + ic('MapPin', 20) + addr() + '</div>'
  h +=
    field('time', 'Желаемое время|Қалаған уақыт', 'Как можно скорее|Мүмкіндігінше тезірек', 45) +
    field(
      'note',
      'Комментарий к заказу|Тапсырысқа қатысты өтініш',
      'Например, приборы на двоих|Мысалы, екі адамға ас құралдары',
    ) +
    '<div class="between sum">' +
    t('За блюда|Тағамдар сомасы') +
    '<strong>' +
    money(total()) +
    '</strong></div><p class="fine">' +
    t(
      state.mode
        ? 'Время готовности подтверждает кафе.|Дайын болатын уақытты кафе растайды.'
        : 'Доставка оплачивается отдельно. Сумму и время подтвердит кафе.|Жеткізу ақысы бөлек. Соманы және уақытты кафе растайды.',
    ) +
    '</p>'
  sheet(
    'checkout',
    'Оформление|Тапсырысты рәсімдеу',
    h,
    b(
      'preview',
      ic('MessageCircle', 21) + t('Показать текст для WhatsApp|WhatsApp мәтінін көру'),
      'pill dark grow',
    ),
    'cart',
  )
}
function preview() {
  const test = t('ДЕМО · Пример, готовить не нужно!|ДЕМО · Дайындаудың қажеті жоқ!')
  const m = [
    test,
    'Balgyntamaq · ' + t('Текели|Текелі'),
    '',
    ...state.cart.map(
      (l, i) =>
        i +
        1 +
        '. ' +
        dishName(l) +
        ' × ' +
        l.q +
        ' — ' +
        money(price(l) * l.q) +
        '\n' +
        lineDetails(l) +
        '\n',
    ),
    '',
    t('За блюда|Тағамдар сомасы') + ' — ' + money(total()),
    state.mode
      ? t('Самовывоз|Алып кету') + ' · ' + addr()
      : t('Доставка|Жеткізу') + ' · ' + (form.address.trim() || t('адрес для примера|үлгі мекенжай')),
    t('Время|Уақыт') + ' — ' + (form.time.trim() || t('как можно скорее|мүмкіндігінше тезірек')),
    form.note.trim(),
    state.mode
      ? t('Прошу подтвердить время готовности.|Дайын болатын уақытты нақтылап жіберіңізші.')
      : t('Прошу уточнить стоимость и время доставки.|Жеткізу ақысы мен уақытын нақтылап жіберіңізші.'),
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
  sheet(
    'preview',
    'Текст для WhatsApp|WhatsApp хабарламасы',
    '<div class="bubble"><div id="msg">' +
      esc(m) +
      '</div><div class="mark">ДЕМО ' +
      ic('CheckCheck', 16) +
      '</div></div><p class="fine">' +
      t(
        'Это предпросмотр. Чат выбираете сами. В заведение заказ не отправлен.|Бұл тек үлгі. Чатты өзіңіз таңдайсыз. Тапсырыс кафеге жіберілген жоқ.',
      ) +
      '</p>' +
      b('copy', ic('Copy', 17) + t('Скопировать текст|Мәтінді көшіру'), 'textbtn copy') +
      '<div class="again">' +
      b(
        'finish',
        ic('CircleCheck', 18) + t('Завершить демо и очистить корзину|Демоны аяқтап, себетті тазарту'),
        'textbtn',
      ) +
      '</div>',
    '<a class="pill green grow" target="_blank" rel="noreferrer noopener" href="https://wa.me/?text=' +
      encodeURIComponent(m) +
      '">' +
      ic('MessageCircle', 21) +
      t('Выбрать чат в WhatsApp|WhatsApp чатын таңдау') +
      ic('ArrowUpRight', 19) +
      '</a>',
    'checkout',
  )
}
function info() {
  sheet(
    'info',
    'О кафе|Кафе туралы',
    '<div class="infoBrand">' +
      brand() +
      '</div><div class="detail">' +
      ic('MapPin') +
      addr() +
      '</div><div class="detail">' +
      ic('Clock') +
      t('Ежедневно с 10:00 до 22:00|Күн сайын 10:00–22:00') +
      '</div><div class="detail">' +
      ic('Bike') +
      t('Доставка по Текели и самовывоз|Текелі ішінде жеткізу және алып кету') +
      '</div><a class="detail" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/balgyntamaq_tekeli/">' +
      ic('Instagram') +
      '@balgyntamaq_tekeli' +
      ic('ArrowUpRight', 17) +
      '</a><a class="detail" target="_blank" rel="noopener noreferrer" href="https://2gis.kz/almaty/firm/70000001091463092">' +
      ic('Navigation') +
      t('Посмотреть в 2ГИС|2GIS картасынан көру') +
      ic('ArrowUpRight', 17) +
      '</a><div class="demo">' +
      ic('Info', 20) +
      '<span>' +
      t(
        'Демонстрационный сайт CIDZO. Цены донеров взяты с фото меню и могут измениться. Остальные блюда, цены и все фото приведены для примера. Настоящие заказы и оплата отключены.|CIDZO демосы. Дөнер бағасы мәзір суретінен алынды, өзгеруі мүмкін. Басқа тағамдар, олардың бағасы мен барлық суреттер үлгі ретінде берілген. Нақты тапсырыс пен төлем қабылданбайды.',
      ) +
      '</span></div>',
    b('menu', t('К меню|Мәзірге'), 'pill yellow grow'),
  )
}
function refreshCart() {
  save()
  chrome()
  showCards()
}
function browse(c) {
  if (modal.open) closePanel()
  category = c
  query = ''
  chrome()
  controls()
  showCards()
  $('#catalog').scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  })
}
function move(n) {
  slide = (n + slides.length) % slides.length
  hero()
}
function act(str) {
  const [key, x, y] = str.split(':'),
    i = +x,
    l = draft[di]
  switch (key) {
    case 'lang':
      state.lang = 1 - state.lang
      save()
      render()
      break
    case 'home':
      category = 0
      query = ''
      slide = 0
      render()
      window.scrollTo(0, 0)
      break
    case 'cat':
      browse(i)
      break
    case 'menu':
      browse(0)
      break
    case 'search': {
      const on = $('.toolbar').classList.toggle('searching')
      if (on) $('#q').focus()
      else {
        query = ''
        $('#q').value = ''
        showCards()
      }
      break
    }
    case 'mode':
      state.mode = i
      save()
      controls()
      if (view === 'cart') cart()
      if (view === 'checkout') checkout()
      break
    case 'fav':
      browse(category === -1 ? 0 : -1)
      break
    case 'info':
      info()
      break
    case 'like':
      state.likes = toggle(state.likes, x)
      save()
      showCards()
      notify(
        state.likes.includes(x)
          ? 'Добавлено в избранное|Таңдаулыға қосылды'
          : 'Убрано из избранного|Таңдаулыдан алынды',
      )
      break
    case 'prev':
      move(slide - 1)
      break
    case 'next':
      move(slide + 1)
      break
    case 'slide':
      move(i)
      break
    case 'dish':
      openFood(x)
      break
    case 'unit':
      di = i
      editor()
      break
    case 'delunit':
      draft.splice(di, 1)
      di = Math.max(0, di - 1)
      editor()
      break
    case 'another':
      if (draft.length >= 8) return
      if (l.q > 1) {
        const n = Math.min(8, l.q)
        if (n < l.q) {
          $('.inside').scrollTop = 0
          if (!$('.intro + .fine'))
            $('.intro').insertAdjacentHTML(
              'afterend',
              '<p class="fine">' +
                t(
                  'Можно настроить до 8 разных донеров за раз.|Бір жолы 8 түрлі дөнерге дейін таңдауға болады.',
                ) +
                '</p>',
            )
          return
        }
        l.q = 1
        draft = Array.from({ length: n }, () => structuredCopy(l))
        di = 1
      } else {
        let copy = fresh(l.id)
        copy.v = l.v
        copy.size = l.size
        draft.push(copy)
        di = draft.length - 1
      }
      editor()
      $('.inside').scrollTop = 0
      break
    case 'size':
      l.size = i
      editor()
      break
    case 'pref':
      l.prefs = toggle(l.prefs, i)
      editor()
      break
    case 'extra':
      l.extras = toggle(l.extras, i)
      editor()
      break
    case 'qty':
      l.q = Math.max(1, Math.min(30, l.q + i))
      editor()
      break
    case 'commit':
      if (edit >= 0) state.cart.splice(edit, 1, ...draft)
      else state.cart.push(...draft)
      refreshCart()
      cart()
      $('.inside').scrollTop = 0
      break
    case 'cart':
      cart()
      break
    case 'line':
      state.cart[i].q = Math.min(30, state.cart[i].q + Number(y))
      if (!state.cart[i].q) state.cart.splice(i, 1)
      refreshCart()
      cart()
      break
    case 'delete':
      state.cart.splice(i, 1)
      refreshCart()
      cart()
      break
    case 'edit':
      openFood(state.cart[i].id, i)
      break
    case 'checkout':
      checkout()
      break
    case 'sample':
      form.address = t('Примерная улица, 12|Үлгі көшесі, 12-үй')
      $('[data-field="address"]').value = form.address
      break
    case 'preview':
      preview()
      break
    case 'finish':
      form = { address: '', note: '', time: '' }
      state.cart = []
      save()
      closePanel()
      act('home')
      notify('Демо завершено|Демо аяқталды')
      break
    case 'copy': {
      const done = () => ($('.copy').innerHTML = ic('Check') + t('Скопировано|Көшірілді'))
      const text = $('#msg').textContent
      const fallback = () => {
        let r = document.createRange()
        r.selectNodeContents($('#msg'))
        getSelection().removeAllRanges()
        getSelection().addRange(r)
        if (document.execCommand('copy')) done()
        else
          $('.copy').textContent = t('Выделено. Нажмите «Копировать»|Белгіленді. «Көшіру» түймесін басыңыз')
      }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback)
      else fallback()
      break
    }
    case 'close':
      closePanel()
      break
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]')
  if (b && !b.disabled) act(b.dataset.a)
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    query = e.target.value
    showCards()
  }
  if (e.target.id === 'wish') draft[di].note = e.target.value
  if (e.target.dataset.field) form[e.target.dataset.field] = e.target.value
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'variant') {
    const l = draft[di]
    l.v = +e.target.value
    if (l.v === 1) l.extras = l.extras.filter((j) => j !== 2)
    editor()
  }
})
let start
$('#hero').addEventListener(
  'touchstart',
  (e) => {
    start = e.touches[0]
  },
  { passive: true },
)
$('#hero').addEventListener(
  'touchend',
  (e) => {
    if (!start) return
    const p = e.changedTouches[0],
      x = p.clientX - start.clientX
    if (Math.abs(x) > 48 && Math.abs(x) > 2 * Math.abs(p.clientY - start.clientY))
      move(slide + (x < 0 ? 1 : -1))
    start = null
  },
  { passive: true },
)
render()

if (options.get('demo') === 'pair') {
  draft = [fresh('fried'), fresh('fried')]
  draft[0].prefs = [0]
  draft[1].prefs = [1]
  editor()
}
