'use strict'
let guestLang = u.lang
if (staff) u.lang = 0
const titleMap = {
  menu: 'Меню|Мәзір',
  party: 'На компанию|Топқа',
  delivery: 'Доставка и контакты|Жеткізу және байланыс',
  fav: 'Избранное|Таңдаулы',
  cart: 'Корзина|Себет',
  checkout: 'Оформление|Рәсімдеу',
  orders: 'Мои заказы|Тапсырыстар',
  order: 'Заказ|Тапсырыс',
  together: 'Общая корзина|Ортақ себет',
  more: 'Ещё|Тағы',
  join: 'Приглашение|Шақыру',
  reply: 'Выбор друга|Достың таңдауы',
}
function contactBox() {
  return (
    '<div class="panel stack"><h3>Food Point · ' +
    t('Аксу|Ақсу') +
    '</h3><b>' +
    t('ул. Донентаева, 17В · 2 этаж|Дөнентаев к-сі, 17В · 2-қабат') +
    '</b>' +
    moneyRow('Пн – Чт|Дс – Бс', '12:00–00:00') +
    moneyRow('Пт – Вс|Жм – Жс', db.config.late ? '12:00–01:00' : '12:00–00:00') +
    link(mapUrl, ico('MapPin') + t('Маршрут в 2ГИС|2ГИС картасы'), 'btn primary') +
    link('tel:+77760621767', ico('Phone', 18) + '+7 776 062 17 67', 'btn') +
    link(insta, 'Instagram ' + ico('ArrowUpRight', 16), 'soft') +
    '</div>'
  )
}
function delivery() {
  const c = db.config
  return (
    sec(titleMap.delivery) +
    '<div class="columns">' +
    contactBox() +
    '<div class="panel stack"><h3>' +
    t('Как получить заказ|Қалай алуға болады') +
    '</h3>' +
    moneyRow('Самовывоз|Өзіңіз алып кету', t('Бесплатно|Тегін')) +
    moneyRow(
      'Доставка по Аксу|Ақсу қаласына жеткізу',
      c.deliveryOn ? money(c.delivery) : t('Недоступна|Қолжетімсіз'),
    ) +
    (c.deliveryOn ? moneyRow('Бесплатная доставка от|Тегін жеткізу', money(c.free)) : '') +
    moneyRow('Приготовление от|Дайындау уақыты', c.prepare + ' ' + t('мин|мин')) +
    '<p>' +
    t(
      'Выберите блюда и удобное время. Точную стоимость и время доставки подтвердит кафе.|Тағам мен уақытты таңдаңыз. Жеткізу құны мен уақытын кафе растайды.',
    ) +
    '</p>' +
    demoInfo() +
    menuLink() +
    '</div></div>'
  )
}
function more() {
  const items = [
    ['party', 'UsersRound', titleMap.party],
    ['together', 'ShoppingBasket', titleMap.together],
    ['fav', 'Heart', titleMap.fav],
    ['delivery', 'MapPin', titleMap.delivery],
    ['admin', 'MonitorCog', 'Для сотрудников · демо|Қызметкерлерге · демо'],
  ]
  return (
    sec(titleMap.more) +
    '<div class="panel stack compact">' +
    items
      .map(([k, icon, l]) =>
        link(
          k === 'admin' ? 'admin.html' : '#' + k,
          ico(icon) + label(l) + ico('ChevronRight', 16),
          'pair btn',
        ),
      )
      .join('') +
    btn('install', ico('Smartphone') + t('Установить на телефон|Телефонға орнату'), 'btn') +
    btn('lang', 'Русский / Қазақша', 'soft') +
    '</div>'
  )
}
function fav() {
  const list = u.fav.map(item).filter((i) => i?.active)
  return (
    sec(titleMap.fav) +
    (list.length
      ? '<div class="catalog">' + list.map(card).join('') + '</div>'
      : empty(
          'Heart',
          'Избранное пока пусто|Әзірге бос',
          'Нажмите на сердечко рядом с блюдом|Тағамға жүрекше қойыңыз',
          menuLink(),
        ))
  )
}
function render() {
  clearInterval(groupTimer)
  document.documentElement.lang = u.lang ? 'kk' : 'ru'
  if (staff) {
    root.innerHTML = staffScreen()
    qr()
    for (const tabs of $$('.staff .tabs')) {
      let active = tabs.querySelector('.active')
      if (active)
        tabs.scrollLeft = Math.max(
          0,
          active.getBoundingClientRect().left -
            tabs.getBoundingClientRect().left -
            (tabs.clientWidth - active.offsetWidth) / 2,
        )
    }
    if ($('#posSearch'))
      $('#posSearch').oninput = (ev) => {
        posSearch = ev.target.value
        $('#posItems').innerHTML = posProducts()
      }
    return
  }
  const views = {
    menu,
    party,
    cart,
    delivery,
    fav,
    checkout,
    order: () => track(sub),
    orders: orderHistory,
    more,
    together: groupView,
    join: groupView,
    reply: groupView,
  }
  const body = Object.hasOwn(views, page) ? views[page]() : menu()
  document.title = 'Food Point · ' + t('Аксу|Ақсу') + ' — ' + t(titleMap[page] || titleMap.menu)
  root.innerHTML =
    header() +
    '<main class="wrap">' +
    (u.group && !['join', 'reply', 'together', 'order'].includes(page)
      ? link(
          '#together',
          ico('UsersRound', 18) + t('Общая корзина|Ортақ себет') + ico('ArrowRight', 18),
          'groupNote',
        )
      : '') +
    body +
    '</main>' +
    footer() +
    bottom()
  document.body.classList.toggle('scrolled', scrollY > 124)
  if ($('#checkout')) showMethods(checkoutState.pay)
  if (page === 'party' && proposal) showProposal(false)
  if (page === 'together' && connected && u.group?.host)
    groupTimer = setInterval(() => syncGroup(false), 3000)
  if ($('.cats .active')) $('.cats').scrollLeft = Math.max(0, $('.cats .active').offsetLeft - 55)
  if ($('.hero')) {
    let x = 0,
      y = 0
    $('.hero').ontouchstart = (v) => {
      x = v.touches[0].clientX
      y = v.touches[0].clientY
    }
    $('.hero').ontouchend = (v) => {
      let dist = x - v.changedTouches[0].clientX
      if (Math.abs(dist) > 55 && Math.abs(y - v.changedTouches[0].clientY) < 50) {
        slide += Math.sign(dist)
        $('#banners').innerHTML = hero()
        bindSwipe()
      }
    }
  }
}
function bindSwipe() {
  render()
}
function go(route) {
  closePop()
  if (location.hash === '#' + route) navigate()
  else location.hash = route
}
function navigate() {
  closePop()
  let route = location.hash.slice(1).split('/')
  page =
    route.shift() || (staff ? (location.pathname.endsWith('kitchen.html') ? 'kitchen' : 'admin') : 'menu')
  sub = route.join('/')
  let deep = page === 'dish'
  if (deep || (!staff && !Object.hasOwn(titleMap, page))) page = 'menu'
  if (page === 'checkout' && !verifyCart()) return
  if (page === 'cart') {
    if (!verifyCart(false)) toast('Меню изменилось. Проверьте корзину|Мәзір өзгерді. Себетті тексеріңіз')
  }
  render()
  window.scrollTo(0, 0)
  if (deep) showDish(sub)
  if (page === 'order' && order(sub)?.status === 0) payDemo(order(sub))
  if (page === 'join') {
    if (!/^[a-f0-9]{28}$/.test(sub)) return go('together')
    if (u.group?.host && u.group.id === sub) return go('together')
    pop(
      t('Вас пригласили|Сізді шақырды'),
      '<div class="stack"><p>' +
        t(
          'Ваши блюда попадут в общий заказ только после подтверждения. Если у вас есть другая группа, вы выйдете из неё.|Таңдауыңыз растағаннан кейін ғана жіберіледі. Алдыңғы топтан шығасыз.',
        ) +
        '</p>' +
        btn('join', t('Присоединиться|Қосылу'), 'btn primary') +
        '</div>',
    )
  }
  if (page === 'reply') openReturn()
}
async function copyText(s, msg = 'Скопировано|Көшірілді') {
  try {
    await navigator.clipboard.writeText(s)
    toast(msg)
  } catch {
    window.prompt(t('Скопируйте текст|Мәтінді көшіріңіз'), s)
  }
}
function confirmBox(title, msg, action) {
  pop(
    t(title),
    '<div class="stack"><p>' +
      label(msg) +
      '</p>' +
      btn(action, t('Подтвердить|Растау'), 'btn primary') +
      btn('close', t('Назад|Артқа'), 'btn') +
      '</div>',
  )
}
function saved(message) {
  save(true)
  closePop()
  render()
  if (message) toast(message)
}
function handle(a, b, c) {
  const j = Number(b),
    k = Number(c),
    lines = u[fulfil()],
    o = order(j)
  switch (a) {
    case 'close':
      closePop()
      if (location.hash.startsWith('#dish/')) window.history.replaceState(null, '', '#menu')
      if (page === 'join' || page === 'reply') go('together')
      break
    case 'back':
      go(page === 'checkout' ? 'cart' : page === 'order' ? 'orders' : 'menu')
      break
    case 'lang':
      if ($('#party')) plan.budget = +$('#party [name=budget]').value
      if ($('#checkout')) checkoutState = Object.fromEntries(new FormData($('#checkout')))
      u.lang = 1 - u.lang
      save()
      render()
      break
    case 'location':
      pop(t('Как нас найти|Мекенжай'), contactBox())
      break
    case 'slide':
    case 'show':
      slide = a === 'slide' ? slide + j : j
      $('#banners').innerHTML = hero()
      bindSwipe()
      break
    case 'cat':
      cat = j
      query = ''
      updateList(true)
      break
    case 'filters':
      filters()
      break
    case 'search':
      search()
      break
    case 'find':
      query = $('#q').value
      cat = 0
      closePop()
      updateList(true)
      break
    case 'clear':
      sort = 'default'
      cat = 0
      priceCap = 0
      filter = ''
      query = ''
      closePop()
      updateList(false)
      break
    case 'love':
      u.fav = u.fav.includes(j) ? u.fav.filter((id) => id !== j) : [...u.fav, j]
      save()
      render()
      break
    case 'dish':
      showDish(j)
      break
    case 'editline':
      showDish(lines[j].id, j)
      break
    case 'size':
      position.size = j === 2
      $$('dialog .segment button').forEach((n, idx) => n.classList.toggle('chosen', idx === j - 1))
      drawPrice()
      break
    case 'quantity':
      position.q += j
      drawPrice()
      break
    case 'add':
      if (!item(position.id)?.active) {
        closePop()
        render()
        return toast('Блюдо недоступно|Тағам қолжетімсіз')
      }
      commitLine()
      break
    case 'share':
    case 'itemLink':
      copyText(base() + '#dish/' + j)
      break
    case 'line':
    case 'remove':
      if (!lines[j]) return
      if (a === 'remove' || lines[j].q + k < 1) lines.splice(j, 1)
      else lines[j].q = Math.min(99, lines[j].q + k)
      save()
      render()
      break
    case 'clean':
      confirmBox(
        'Очистить заказ?|Тапсырысты тазалау керек пе?',
        'Все выбранные позиции будут удалены.|Барлық таңдалған тағамдар алынып тасталады.',
        'doClean',
      )
      break
    case 'doClean':
      u[fulfil()] = []
      if (!staff) u.code = ''
      save()
      closePop()
      render()
      break
    case 'mode':
      if ($('#checkout')) checkoutState = Object.fromEntries(new FormData($('#checkout')))
      u.mode = b
      save()
      render()
      break
    case 'sample':
      $('[name=name]').value = 'Айдана'
      $('[name=phone]').value = '+7 700 000 00 00'
      if ($('[name=address]')) $('[name=address]').value = t('Тестовый адрес, 12|Үлгі мекенжай, 12')
      break
    case 'copyOrder':
      copyText(demoMessage(pending))
      break
    case 'submitOrder':
      placeOrder()
      break
    case 'pay':
      payDemo(o)
      break
    case 'payok':
      if (o?.status === 0) {
        markPaid(o, 'card')
        saved('Оплачено в демо · заказ на кухне|Сынақ төлемі сәтті өтті')
      }
      break
    case 'payno':
      pop(
        t('Платёж отклонён|Төлем қабылданбады'),
        '<div class="stack"><p>' +
          t(
            'Заказ сохранён. Кухня получит его после успешной оплаты.|Тапсырыс сақталды. Төлемнен кейін асүйге жіберіледі.',
          ) +
          '</p>' +
          btn('pay:' + j, t('Повторить попытку|Қайталау'), 'btn primary') +
          '</div>',
      )
      break
    case 'cancel':
      confirmBox(
        'Отменить заказ?|Тапсырыстан бас тарту?',
        o.paid
          ? 'Будет отмечен тестовый возврат.|Сынақ қайтарымы тіркеледі.'
          : 'Кухня перестанет видеть заказ.|Асүйде көрсетілмейді.',
        'void:' + j,
      )
      break
    case 'void':
      if (o && o.status < (staff ? 4 : 2)) {
        o.refund = o.paid
        if (o.refund) o.refundedAt = Date.now()
        o.paid = false
        o.status = 5
        saved('Заказ отменён|Тапсырыс жойылды')
      }
      break
    case 'repeat': {
      let skipped = 0
      for (let l of o.lines) {
        let line = buildLine(l)
        if (line) merge(u.cart, line)
        else skipped++
      }
      save()
      go('cart')
      if (skipped) toast('Часть блюд недоступна|Кейбір тағамдар қолжетімсіз')
      break
    }
    case 'prefer':
    case 'guests':
      plan.budget = +$('#party [name=budget]').value
      proposal = null
      if (a === 'prefer') plan.cat = j
      else plan.count = Math.min(12, Math.max(1, plan.count + j))
      render()
      break
    case 'shuffle':
      plan.seed++
      showProposal()
      break
    case 'swap':
      swap(j)
      break
    case 'replace':
      proposal[j] = buildLine({ id: k })
      closePop()
      showProposal(false)
      break
    case 'bundle':
      proposal.forEach((l) => merge(u.cart, { ...l }))
      save()
      go('cart')
      break
    case 'create':
      createGroup()
      break
    case 'local':
      addByName()
      break
    case 'leave':
      u.group = null
      save()
      go('cart')
      break
    case 'invite':
      copyText(base() + '#join/' + u.group.id)
      break
    case 'join':
      u.group = u.group?.id === sub ? u.group : { id: sub, key: token(), host: false }
      save()
      go('menu')
      break
    case 'sync':
      syncGroup(true)
      break
    case 'contribute':
      sendPart()
      break
    case 'role':
      pop(
        'Демо-роль',
        '<div class="stack"><small>Режим просмотра на этом устройстве</small>' +
          Object.entries(roles)
            .map(([k, n]) => btn('as:' + k, n, 'btn'))
            .join('') +
          '</div>',
      )
      break
    case 'as':
      u.role = b
      save()
      go(b === 'cook' ? 'kitchen' : b === 'cashier' ? 'pos' : 'admin')
      break
    case 'seed':
      seed()
      break
    case 'posNext':
      nextPOS()
      break
    case 'lane':
      lane = b
      render()
      break
    case 'range':
      reportRange = b
      render()
      break
    case 'csv':
      exportCSV()
      break
    case 'advance':
      if (o && o.status === k && (k === 1 || k === 2 || (k === 3 && o.paid))) {
        o.status++
        saved('Статус изменён')
      }
      break
    case 'receive':
      receive(o)
      break
    case 'toggle':
      item(j).active = !item(j).active
      saved()
      break
    case 'edit':
      editDish(b)
      break
    case 'resetAll':
      confirmBox(
        'Сбросить демонстрацию?',
        'Исчезнут тестовые заказы и изменения на этом устройстве. Меню вернётся к начальным значениям.',
        'doReset',
      )
      break
    case 'doReset':
      localStorage.removeItem(shopKey)
      localStorage.removeItem(prefsKey)
      location.href = './'
      break
    case 'newTeam':
      pop(
        'Добавить сотрудника',
        '<form id="team" class="stack">' +
          field('Демо-имя', 'name', '', 'required maxlength="30"') +
          select('Роль', 'role', roles, 'cook') +
          '<button class="btn primary">Добавить</button></form>',
      )
      break
    case 'delTeam':
      db.team.splice(j, 1)
      saved()
      break
    case 'install':
      pop(
        t('На главный экран|Басты экранға'),
        '<p>' +
          t(
            'В Safari нажмите «Поделиться» → «На экран Домой». В Chrome откройте меню и выберите «Добавить на главный экран».|Safari-де «Бөлісу» → «Басты экранға». Chrome мәзірінде «Басты экранға қосу» тармағын таңдаңыз.',
          ) +
          '</p>',
      )
      break
  }
}
document.addEventListener('click', (ev) => {
  const button = ev.target.closest('button[data-do]')
  if (button) handle(...button.dataset.do.split(':'))
  if (ev.target === dialog) {
    let r = dialog.getBoundingClientRect()
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
      handle('close')
  }
  if (ev.target.closest('a:not([target])') && dialog.open) closePop()
  if (ev.target.closest('a[href="#menu"]')) {
    cat = 0
    query = ''
    filter = ''
    priceCap = 0
    sort = 'default'
    if (page === 'menu') {
      render()
      scrollTo(0, 0)
    }
  }
})
dialog.addEventListener('cancel', (ev) => {
  ev.preventDefault()
  handle('close')
})
document.addEventListener('change', (ev) => {
  if (ev.target.matches('[data-extra]')) {
    position.add = $$('[data-extra]:checked').map((x) => +x.dataset.extra)
    drawPrice()
  }
  if (ev.target.name === 'channel') showMethods()
})
document.addEventListener('submit', (ev) => {
  ev.preventDefault()
  const f = Object.fromEntries(new FormData(ev.target))
  switch (ev.target.getAttribute('id')) {
    case 'filters':
      priceCap = +f.price
      filter = f.mild ? 'nospicy' : ''
      sort = f.sort
      closePop()
      updateList(false)
      break
    case 'checkout':
      handleCheckout(f)
      break
    case 'promo':
      u.code = f.code.trim().toUpperCase()
      if (u.code && u.code !== db.config.promo) {
        u.code = ''
        toast('Код недействителен|Код жарамсыз')
      } else toast(u.code ? 'Скидка применена|Жеңілдік қосылды' : 'Промокод убран|Код өшірілді')
      save()
      render()
      break
    case 'party':
      plan.budget = +f.budget
      plan.seed = 0
      showProposal()
      $('#ideas').scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      break
    case 'local':
      if (!f.name.trim() || !f.food || !item(f.food)?.active)
        return toast('Проверьте имя и блюдо|Есім мен тағамды тексеріңіз')
      merge(u.cart, buildLine({ id: +f.food, q: f.qty }, f.name.trim()))
      save()
      closePop()
      render()
      break
    case 'newpos': {
      if (!u.pos.length) return
      let lines = u.pos.map((l) => buildLine(l))
      if (lines.some((l, j) => !l || l.price !== u.pos[j].price)) {
        u.pos = lines.filter(Boolean)
        save()
        closePop()
        render()
        toast('Проверьте позиции')
        return
      }
      let o = record({
        mode: f.mode,
        table: f.mode === 'table' ? f.table : '',
        name: f.mode === 'pickup' ? f.table : '',
        note: f.note,
        channel: 'pos',
        slot: Date.now(),
        lines,
        pay: f.pay === 'later' ? 'cash' : f.pay,
        ...calculate(lines, db.config, f.mode, ''),
      })
      if (f.pay !== 'later') markPaid(o, f.pay, f.received)
      u.pos = []
      saved()
      receipt(o)
      break
    }
    case 'receive': {
      const o = order(f.id)
      if (!o || o.paid || o.status === 5) return
      markPaid(o, f.pay, f.received)
      saved()
      receipt(o)
      break
    }
    case 'editDish': {
      const isNew = f.id === 'new',
        id = isNew ? db.items.length : +f.id,
        old = item(id)
      if (!f.n.trim() || !f.w.trim()) return toast('Укажите название и размер порции')
      const pair = (k) => f[k].trim() + (f[k + 'k'].trim() ? '|' + f[k + 'k'].trim() : '')
      const i = {
        id,
        n: pair('n'),
        d: pair('d'),
        w: pair('w'),
        p: +f.price,
        c: +f.category,
        active: !!f.active,
        extras: !!f.extras,
        photo: editPhoto,
        img: old?.img ?? thumb[+f.category],
      }
      db.items[id] = i
      if (save(true)) {
        closePop()
        render()
        toast('Меню обновлено')
      } else {
        if (isNew) db.items.pop()
        else db.items[id] = old
        ev.target.insertAdjacentHTML('beforeend', '<p>Не хватает памяти. Уменьшите размер фото.</p>')
      }
      break
    }
    case 'settings':
      db.config = {
        accept: !!f.accept,
        deliveryOn: !!f.deliveryOn,
        delivery: +f.delivery,
        free: +f.free,
        promo: f.promo.trim().toUpperCase(),
        discount: +f.discount,
        late: +f.late,
        prepare: +f.prepare,
        slides: [+f.slide0, +f.slide1, +f.slide2],
      }
      saved('Настройки сохранены')
      break
    case 'team':
      db.team.push({ n: f.name.trim(), role: f.role })
      saved()
      break
  }
})
window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 124), {
  passive: true,
})
window.addEventListener('hashchange', navigate)
window.addEventListener('storage', (ev) => {
  if (![shopKey, prefsKey].includes(ev.key)) return
  if (ev.key === shopKey) {
    db = read(shopKey, initial())
    proposal = null
  }
  if (ev.key === prefsKey) {
    let saved = read(prefsKey, null)
    if (saved) {
      u = saved
      guestLang = u.lang
    }
    if (staff) u.lang = 0
  }
  if (!dialog.open && !['checkout', 'settings'].includes(page)) {
    if (page === 'cart') verifyCart(false)
    render()
  }
  if (page === 'checkout' && !staff && ev.key === shopKey) {
    closePop()
    go('cart')
  }
})
window.addEventListener('pageshow', (ev) => {
  if (ev.persisted) location.reload()
})
navigate()
if (location.protocol !== 'file:' && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => {})
