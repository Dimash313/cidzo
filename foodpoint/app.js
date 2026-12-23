'use strict'
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  root = $('#app'),
  dialog = $('dialog')
const shopKey = 'foodpoint:demo:3',
  prefsKey = 'fp:visitor:3'
const read = (key, def) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || def
  } catch {
    return def
  }
}
let db = read(shopKey, initial()),
  u = read(prefsKey, {
    lang: 0,
    cart: [],
    fav: [],
    mode: 'pickup',
    code: '',
    address: '',
    party: '',
    pos: [],
    role: 'admin',
  })
let staff = location.pathname.endsWith('admin.html') || location.pathname.endsWith('kitchen.html'),
  page = '',
  sub = '',
  modal = '',
  slide = 0,
  cat = 0,
  query = '',
  sort = 'default',
  filter = '',
  priceCap = 0,
  person = '',
  position = null,
  editing = -1,
  toastTimer,
  groupTimer,
  connected = document.documentElement.dataset.sync === 'true'
let prefix = staff ? './' : '',
  demoName = 'Демо · тестовые данные|Демо · сынақ деректері'
const e = (s) =>
  String(s ?? '').replace(
    /[<>&"']/g,
    (x) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[x],
  )
const t = (s) => String(s ?? '').split('|')[u.lang] || String(s ?? '').split('|')[0]
const label = (s) => e(t(s)),
  money = (n) => Number(n).toLocaleString('ru-RU') + ' ₸',
  sum = (l) => l.reduce((s, i) => s + i.q * i.price, 0),
  count = (l) => l.reduce((s, i) => s + i.q, 0)
const item = (id) => db.items.find((i) => i.id === +id),
  order = (id) => db.orders.find((o) => o.id === +id)
const ico = (s, w = 21, extra = '') =>
  '<svg aria-hidden="true" width="' +
  w +
  '" height="' +
  w +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" ' +
  extra +
  '>' +
  art[s] +
  '</svg>'
const attr = (s) => (s ? ' aria-label="' + label(s) + '" title="' + label(s) + '"' : '')
const btn = (a, title, cls = '', name = '', opt = '') =>
  '<button type="button" data-do="' +
  e(a) +
  '" class="' +
  cls +
  '"' +
  attr(name) +
  ' ' +
  opt +
  '>' +
  title +
  '</button>'
const iconBtn = (a, icon, name, cls = 'round', size = 21) => btn(a, ico(icon, size), cls, name)
const link = (href, body, cls = '', name = '') =>
  '<a href="' +
  e(href) +
  '" ' +
  (href.startsWith('https:') ? 'target="_blank" rel="noopener noreferrer"' : '') +
  ' class="' +
  cls +
  '"' +
  attr(name) +
  '>' +
  body +
  '</a>'
const tag = (s, cls = '') => '<span class="tag ' + cls + '">' + s + '</span>'
const moneyRow = (a, b) => '<div class="pair"><span>' + label(a) + '</span><strong>' + b + '</strong></div>'
const field = (a, name, val = '', opts = '', type = 'text') =>
  '<label class="field">' +
  label(a) +
  '<input name="' +
  name +
  '" value="' +
  e(val) +
  '" type="' +
  type +
  '" ' +
  opts +
  '></label>'
const select = (a, name, values, val, opts = '') =>
  '<label class="field">' +
  label(a) +
  '<select name="' +
  name +
  '" ' +
  opts +
  '>' +
  Object.entries(values)
    .map(
      ([k, l]) =>
        '<option value="' +
        e(k) +
        '" ' +
        (String(val) === k ? 'selected' : '') +
        '>' +
        label(l) +
        '</option>',
    )
    .join('') +
  '</select></label>'
const pic = (i) => i.photo || 'assets/' + (i.img === 25 ? 'together1024' : i.img) + '.webp'
const food = (i, cls = '', lazy = true) =>
  '<img class="' +
  cls +
  '" src="' +
  e(pic(i)) +
  '" alt="' +
  label(i.n) +
  '" ' +
  (lazy ? 'loading="lazy"' : '') +
  ' decoding="async">'
const clock = (stamp) => todayKZ(stamp).toISOString().slice(11, 16)
const date = (stamp) => todayKZ(stamp).toISOString().slice(0, 10)
const timeText = (stamp) => {
  let d = date(stamp)
  return (
    (d === date()
      ? t('Сегодня|Бүгін')
      : d === date(Date.now() + 86400000)
        ? t('Завтра|Ертең')
        : d.slice(8) + '.' + d.slice(5)) +
    ' · ' +
    clock(stamp)
  )
}
function toast(s) {
  const el = $('#toast')
  ;(dialog.open ? dialog : document.body).append(el)
  el.textContent = t(s)
  el.classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('on'), 2700)
}
function save(shop = false) {
  try {
    localStorage.setItem(prefsKey, JSON.stringify(staff ? { ...u, lang: guestLang } : u))
    if (shop) localStorage.setItem(shopKey, JSON.stringify(db))
    return true
  } catch {
    toast('Недостаточно места в браузере|Жад жеткіліксіз')
    return false
  }
}
function pop(title, body, kind = '') {
  if (dialog.contains($('#toast'))) document.body.append($('#toast'))
  modal = kind
  dialog.className = kind
  dialog.innerHTML =
    '<div class="modalHead"><h2 id="popup">' +
    title +
    '</h2>' +
    iconBtn('close', 'X', 'Закрыть|Жабу') +
    '</div>' +
    body
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function closePop() {
  if (dialog.contains($('#toast'))) document.body.append($('#toast'))
  dialog.close()
  modal = ''
  dialog.innerHTML = ''
}
function empty(icon, txt, msg, button = '') {
  return (
    '<div class="empty">' +
    ico(icon, 38) +
    '<h3>' +
    label(txt) +
    '</h3><p>' +
    label(msg) +
    '</p>' +
    button +
    '</div>'
  )
}
const menuLink = () => link('#menu', t('К меню|Мәзірге') + ico('ArrowRight', 18), 'btn primary')
const sec = (title, info = '') =>
  '<div class="top"><div>' +
  btn('back', ico('ArrowLeft', 17) + t('Назад|Артқа'), 'soft') +
  '<h1>' +
  label(title) +
  '</h1></div>' +
  info +
  '</div>'
const stepper = (n, cmd) =>
  '<div class="step">' +
  iconBtn(cmd + ':-1', 'Minus', 'Уменьшить|Азайту', '', 17) +
  '<b>' +
  n +
  '</b>' +
  iconBtn(cmd + ':1', 'Plus', 'Увеличить|Көбейту', '', 17) +
  '</div>'
function header() {
  const opened = serving(Date.now(), db.config),
    qty = count(u.cart)
  return `<header><div class="wrap bar">
 ${link('./', '<img src="assets/logo.jpg" width="68" height="68" alt="Food Point">', 'brand')}
 ${btn('location', '<span class="city">' + ico('MapPin', 16) + t('Аксу|Ақсу') + ico('ChevronDown', 15) + '</span><small><i class="light ' + (opened < 0 ? 'off' : '') + '"></i>' + (opened < 0 ? t('С 12:00|12:00-ден') : u.lang ? (opened ? '01:00' : '00:00') + '-ге дейін' : 'До ' + (opened ? '01:00' : '00:00')) + '</small>', 'place')}
 <nav>${[
   ['menu', 'Меню|Мәзір'],
   ['party', 'На компанию|Топқа'],
   ['delivery', 'Доставка|Жеткізу'],
   ['orders', 'Мои заказы|Тапсырыстар'],
 ]
   .map(([id, s]) => link('#' + id, t(s), id === page ? 'selected' : ''))
   .join('')}</nav>
 <div class="end">${btn('lang', ico('Globe', 18) + (u.lang ? 'ҚАЗ' : 'РУС'), 'locale', 'Русский / Қазақша')}${link('#fav', ico('Heart', 23) + (u.fav.length ? '<i></i>' : ''), 'round favLink ' + (page === 'fav' ? 'marked' : ''), 'Избранное|Таңдаулы')}
 ${link('#cart', ico('ShoppingBag', 21) + t('Корзина|Себет') + '<b class="n">' + qty + '</b>', 'btn primary topCart')}</div></div></header>`
}
function bottom() {
  let cartJump =
    u.cart.length && ['menu', 'fav'].includes(page)
      ? link(
          '#cart',
          ico('ShoppingBag', 18) + t('Корзина|Себет') + ' · ' + money(sum(u.cart)) + ico('ArrowRight', 17),
          'btn primary floatCart',
        )
      : ''
  return (
    cartJump +
    '<nav class="bottom">' +
    [
      ['menu', 'Grid2X2', 'Меню|Мәзір'],
      ['party', 'UsersRound', 'Компания|Топқа'],
      ['cart', 'ShoppingBag', 'Корзина|Себет'],
      ['orders', 'ClipboardList', 'Заказы|Тапсырыс'],
      ['more', 'Menu', 'Ещё|Тағы'],
    ]
      .map(([id, ic, s]) => {
        let active = id === page || (id === 'cart' && page === 'checkout')
        return link(
          '#' + id,
          ico(ic, 22) +
            (id === 'cart' && count(u.cart) ? '<b class="n">' + count(u.cart) + '</b>' : '') +
            t(s),
          active ? 'selected' : '',
        )
      })
      .join('') +
    '</nav>'
  )
}
const footer = () =>
  `<footer><div class="wrap"><div class="footop"><b>Food Point · ${t('Аксу|Ақсу')}</b>${link(mapUrl, t('Донентаева, 17В|Дөнентаев, 17В') + ico('ArrowUpRight', 16))}${link(insta, 'Instagram' + ico('ArrowUpRight', 16))}${link('#delivery', t('Доставка и контакты|Жеткізу және байланыс'))}${link('#orders', t('Мои заказы|Тапсырыстарым'))}${link('admin.html', ico('MonitorCog', 17) + t('Для сотрудников|Қызметкерлерге'))}</div><small>${t('Демо CIDZO. Цены, фото, составы и условия для примера. Заказы в кафе не поступают.|CIDZO демосы. Баға, фото, құрам мен шарттар мысал ретінде берілген. Тапсырыстар кафеге жіберілмейді.')} </small></div></footer>`
function hero() {
  const banners = db.config.slides.map(item).filter((x) => x?.active)
  if (!banners.length) return ''
  slide = (slide + banners.length) % banners.length
  let i = banners[slide],
    combo = i.id === 25 && !i.photo && i.n === menuSeed[25][1]
  return `<section class="hero ${combo ? 'mainset' : 'other'}" aria-label="${t('Предложения|Ұсыныстар')}">
 ${combo ? '<picture><source media="(max-width:720px)" srcset="assets/together1024.webp"><img fetchpriority="high" src="assets/together2000.webp" alt=""></picture>' : food(i, 'dishBanner', false)}
 <div class="bannerInfo"><div class="sticker">${ico(combo ? 'UsersRound' : 'Sparkles', 17) + label(combo ? 'Сет на 3–4 персоны|3–4 адамға арналған сет' : 'Рекомендуем|Ұсынамыз')}</div>
 <h1>${combo ? (u.lang ? 'Бірге <em>дәмдірек!</em>' : 'Вкуснее <em>вместе!</em>') : label(i.n)}</h1>
 <p>${label(i.d)}</p>
 ${btn('dish:' + i.id, '<span>' + t('Выбрать|Таңдау') + '</span><i></i>' + money(i.p) + ico('ArrowRight', 19), 'btn sun')}
 </div>
 ${banners.length < 2 ? '' : '<div class="hcontrols">' + iconBtn('slide:-1', 'ChevronLeft', 'Назад|Артқа') + '<div>' + banners.map((b, j) => btn('show:' + j, '', j === slide ? 'current' : '', b.n)).join('') + '</div>' + iconBtn('slide:1', 'ChevronRight', 'Вперёд|Алға') + '</div>'}
 </section>`
}
function cats() {
  return categories
    .map((s, k) =>
      btn(
        'cat:' + k,
        (k ? '<img src="assets/' + thumb[k] + '.webp" alt="">' : ico('Grid2X2', 18)) + label(s),
        'pill ' + (cat === k ? 'active' : ''),
        '',
        'aria-pressed="' + (k === cat) + '"',
      ),
    )
    .join('')
}
const favBtn = (i) =>
  iconBtn(
    'love:' + i.id,
    'Heart',
    u.fav.includes(i.id) ? 'Убрать из избранного|Таңдаулыдан алып тастау' : 'В избранное|Таңдаулыға',
    'heart ' + (u.fav.includes(i.id) ? 'marked' : ''),
    21,
  )
function card(i, idx) {
  const badge =
    i.id === 2
      ? tag(ico('Flame', 14) + t('Хит|Хит'), 'hot')
      : i.id === 3 || i.id === 5
        ? tag(t('Новинка|Жаңа'), 'fresh')
        : i.id === 24
          ? tag(t('Острое|Ащы'), 'hot')
          : ''
  let qty = count(u.cart.filter((x) => x.id === i.id))
  if (qty > 99) qty = '99+'
  return `<article class="card ${i.img === 25 ? 'mix' : ''}" data-card="${i.id}">${btn('dish:' + i.id, food(i, 'photo', idx > 5) + '<h3>' + label(i.n) + '</h3><p>' + label(i.d) + '</p>', 'view')}
 ${badge}${favBtn(i)}
 <div class="buy"><div><small>${label(i.w)}</small><b>${money(i.p)}</b></div>${btn('dish:' + i.id, (qty ? qty : '') + ico('Plus', 22), 'add ' + (qty ? 'filled' : ''), 'Добавить|Қосу')}</div></article>`
}
function results() {
  const normalize = (s) => s.toLowerCase().replaceAll('ё', 'е')
  let list = categoryOrder
    .map(item)
    .filter(Boolean)
    .concat(db.items.filter((i) => !categoryOrder.includes(i.id)))
  list = list.filter(
    (i) =>
      i.active &&
      (!cat || i.c === cat) &&
      (!priceCap || i.p <= priceCap) &&
      (!filter || filter !== 'nospicy' || ![3, 9, 24].includes(i.id)) &&
      normalize(i.n + ' ' + i.d + ' ' + categories[i.c]).includes(normalize(query.trim())),
  )
  if (sort !== 'default') list.sort((a, b) => (sort === 'asc' ? 1 : -1) * (a.p - b.p))
  let head = cat
    ? categories[cat]
    : query || sort !== 'default' || filter || priceCap
      ? 'Результаты|Нәтижелер'
      : 'Популярное|Танымал'
  return (
    '<div class="menuTitle"><h2>' +
    label(head) +
    (head.startsWith('Поп') ? ico('Flame', 29) : '') +
    '</h2><div class="tools">' +
    btn('search', ico('Search', 20) + t('Найти блюдо|Тағамды іздеу'), 'find', 'Поиск|Іздеу') +
    iconBtn(
      'filters',
      'SlidersHorizontal',
      'Фильтры|Сүзгілер',
      'round ' + (priceCap || filter || sort !== 'default' ? 'active' : ''),
      20,
    ) +
    '</div></div>' +
    (query || filter || priceCap || sort !== 'default'
      ? btn('clear', e(query || t('Сбросить фильтры|Сүзгілерді тазарту')) + ico('X', 17), 'pill reset')
      : '') +
    (list.length
      ? '<div class="catalog">' + list.map(card).join('') + '</div>'
      : empty(
          'Search',
          'Ничего не найдено|Ештеңе табылмады',
          'Попробуйте другую категорию|Басқа санатты көріңіз',
          btn('clear', t('Сбросить|Тазарту'), 'btn primary'),
        ))
  )
}
function menu() {
  return (
    '<div id="banners">' +
    hero() +
    '</div><div class="catbar"><div class="cats">' +
    cats() +
    '</div></div><div id="results">' +
    results() +
    '</div>'
  )
}
function updateList(scroll) {
  $('.cats').innerHTML = cats()
  $('#results').innerHTML = results()
  if (scroll) {
    const bar = $('.catbar'),
      x = bar.getBoundingClientRect().top
    if (x < 0 || x > innerHeight * 0.25) bar.scrollIntoView({ block: 'start', behavior: 'smooth' })
    $('.cats').scrollLeft = Math.max(0, $('.cats .active').offsetLeft - 50)
  }
}
function search() {
  pop(
    t('Поиск по меню|Мәзірден іздеу'),
    '<input class="wide" id="q" type="search" placeholder="' +
      t('Пицца, лосось, лагман…|Пицца, албырт, лағман…') +
      '" value="' +
      e(query) +
      '" aria-label="Поиск"><div id="matches"></div>',
    'search',
  )
  $('#q').focus()
  $('#q').oninput = () => {
    let q = $('#q').value.trim().toLowerCase()
    let items = db.items.filter(
      (i) => i.active && (i.n + ' ' + i.d + ' ' + categories[i.c]).toLowerCase().includes(q),
    )
    $('#matches').innerHTML = items.length
      ? btn(
          'find',
          t('Показать все|Барлығын көрсету') + ' · ' + items.length + ico('ArrowRight', 16),
          'soft',
        ) +
        items
          .slice(0, 8)
          .map((i) => btn('dish:' + i.id, food(i) + label(i.n) + '<b>' + money(i.p) + '</b>', 'match'))
          .join('')
      : empty('Search', 'Нет совпадений|Ештеңе табылмады', 'Измените запрос|Сұрауды өзгертіңіз')
  }
  $('#q').oninput()
  $('#q').onkeydown = (x) => {
    if (x.key === 'Enter' && !x.isComposing) $('#matches button')?.click()
  }
}
function filters() {
  pop(
    t('Фильтры|Сүзгілер'),
    '<form id="filters" class="stack">' +
      select(
        'Сортировка|Сұрыптау',
        'sort',
        {
          default: 'По популярности|Танымал',
          asc: 'Сначала дешевле|Алдымен арзан',
          desc: 'Сначала дороже|Алдымен қымбат',
        },
        sort,
      ) +
      select(
        'Цена до|Шекті баға',
        'price',
        { 0: 'Любая|Барлығы', 1500: '1 500 ₸', 2500: '2 500 ₸', 3500: '3 500 ₸', 5000: '5 000 ₸' },
        priceCap,
      ) +
      '<label class="row"><input type="checkbox" name="mild" ' +
      (filter ? 'checked' : '') +
      '>' +
      t('Без острых блюд|Ащы тағамсыз') +
      '</label><button class="btn primary">' +
      t('Применить|Қолдану') +
      '</button>' +
      btn('clear', t('Сбросить|Тазарту'), 'soft') +
      '</form>',
  )
}
