'use strict'
const sections = {
  cash: ['Касса', 'order'],
  kitchen: ['Кухня', 'cook'],
  courier: ['Доставка', 'bike'],
  inventory: ['Склад', 'box'],
  catalog: ['Меню', 'pizza'],
  report: ['Отчёты', 'graph'],
  settings: ['Настройки', 'gear'],
}
const allSections = Object.keys(sections)
const isAdmin = () => ['admin', 'demo'].includes(role)
const userTabs = () =>
  isAdmin() ? allSections : role === 'stock' ? ['inventory'] : allSections.filter((k) => k === role)
let archive = false,
  period = 'day',
  filterOrder = '',
  onlyLow = false
const lowCount = (v, i) => v <= ({ 0: 6, 17: 8, 15: 30, 16: 30 }[i] || (i > 17 ? 5 : 400))
const boardEmpty = (k, txt) => '<div class="quiet">' + ic(k, 30) + '<p>' + txt + '</p></div>'
function teamView() {
  if (live && role === 'guest')
    return (
      '<main class="wrap login">' +
      logo() +
      '<form id="login" class="box"><h2>Вход для команды</h2>' +
      textfield('Логин', 'login', '', '', 'required autocomplete="username"') +
      textfield('Пароль', 'password', '', '', 'required type="password" autocomplete="current-password"') +
      '<button class="pill primary full">Войти</button></form>' +
      back('menu', 'В меню') +
      '</main>'
    )
  const tabs = userTabs(),
    tab = tabs.includes(sub) ? sub : tabs[0]
  const counts = {
    cash: db.orders.filter(
      (o) => ['wait', 'check', 'late'].includes(o.stage) || (o.stage === 'ready' && o.mode === 'pickup'),
    ).length,
    kitchen: db.orders.filter((o) => ['queue', 'oven'].includes(o.stage)).length,
    courier: db.orders.filter((o) => o.mode === 'delivery' && ['ready', 'road'].includes(o.stage)).length,
    inventory: rest().filter(lowCount).length,
  }
  const bar = tabs
    .map((k) =>
      action(
        'team/' + k,
        ic(sections[k][1], 21) +
          '<span>' +
          sections[k][0] +
          '</span>' +
          (counts[k] ? '<b>' + counts[k] + '</b>' : ''),
        tab === k ? 'chosen' : '',
      ),
    )
    .join('')
  return (
    '<div class="desk"><aside class="rail">' +
    logo() +
    '<div class="worker">' +
    (live ? 'Команда' : 'Демо · Команда') +
    '</div><div class="teamnav">' +
    bar +
    '</div><div class="railfoot">' +
    action('menu', ic('back', 18) + 'Витрина') +
    (live ? btn('logout', 'Выйти') : '') +
    '</div></aside>' +
    '<main class="work"><div class="workhead"><h1>' +
    sections[tab][0] +
    '</h1><div class="rowbtn">' +
    (live
      ? btn('logout', 'Выйти', 'mobOnly pill outline')
      : btn('seed', ic('plus', 18) + 'Пример заказа', 'pill primary')) +
    action('menu', ic('shop', 19) + 'Витрина', 'pill outline') +
    '</div></div>' +
    (!live
      ? '<p class="demolabel">Деморежим · Изменения видны только в этом браузере. В пиццерию ничего не отправляется.</p>'
      : '') +
    {
      cash: cashView,
      kitchen: kitchenView,
      courier: driverView,
      inventory: stockView,
      catalog: manageMenu,
      settings: settingsView,
      report: reports,
    }[tab]() +
    '</main></div>'
  )
}
function stationOrder(o, at) {
  let tools = '',
    who = '',
    tip = ''
  const kitchen = at === 'kitchen',
    cash = at === 'cash',
    driver = at === 'courier'
  if (!kitchen) {
    who =
      '<p class="person"><b>' +
      esc(o.who) +
      '</b> ' +
      (o.phone
        ? '<a class="tel" href="tel:' + esc(o.phone.replace(/[^+0-9]/g, '')) + '">' + esc(o.phone) + '</a>'
        : '') +
      '</p>'
    if (o.address)
      who +=
        '<p>' +
        linkout(
          'https://2gis.kz/shymkent/search/' + encodeURIComponent('Шымкент ' + o.address),
          ic('pin', 16) + ' ' + esc(o.address),
          'greenlink',
        ) +
        '</p>'
    if (driver) who += '<p>Доставка · ' + money(o.fee) + ' · к получению 0 ₸</p>'
  }
  const next = (txt) => btn('next:' + o.id + '-' + o.stage, txt + ic('arrow', 17), 'pill primary full')
  if (cash) {
    if (!live) tip = action('order/' + o.id, 'От лица гостя →', 'greenlink small')
    if (o.stage === 'check') {
      tools = btn('review:' + o.id, 'Сверить оплату и чек', 'pill primary full')
      if (!o.paid) tools += btn('reject:' + o.id, 'Вернуть на проверку гостю', 'textbtn full')
    } else if (o.stage === 'wait') {
      tools =
        '<p class="muted">Заказ ещё не принят. Ожидается ' +
        (o.pay === 'card' ? 'оплата картой.' : 'чек по переводу.') +
        '</p>'
      if (!o.invoice) tools += btn('stop:' + o.id, 'Отменить заявку', 'greenlink')
    } else if (o.stage === 'ready' && o.mode === 'pickup') tools = next('Выдано гостю')
    else if (['queue', 'oven'].includes(o.stage) && isAdmin())
      tools = action('team/kitchen', 'Перейти на кухню ' + ic('arrow', 16), 'pill outline full')
    else if (['ready', 'road'].includes(o.stage) && isAdmin())
      tools = action('team/courier', 'К курьеру ' + ic('arrow', 16), 'pill outline full')
  }
  if (kitchen && o.stage !== 'ready') tools = next(o.stage === 'queue' ? 'В печь' : 'Готово к выдаче')
  if (kitchen && o.stage === 'ready' && isAdmin())
    tools = action(
      o.mode === 'pickup' ? 'team/cash' : 'team/courier',
      o.mode === 'pickup' ? 'На выдачу →' : 'К курьеру →',
      'pill outline full',
    )
  if (driver)
    tools =
      !o.driver && !live
        ? '<p>Ожидает назначения курьера</p>'
        : next(o.stage === 'ready' ? 'Заказ у курьера' : 'Доставлен')
  return (
    '<article class="ticket box" data-match="' +
    o.id +
    ' ' +
    String(o.phone || '').replace(/\D/g, '') +
    '"><div class="line"><strong>№' +
    o.id +
    '</strong>' +
    stage(o) +
    '</div><small>' +
    stamp(o.stamp) +
    ' · ' +
    method(o) +
    ' · ' +
    esc(o.source || 'Сайт') +
    '</small><div class="when">' +
    ic('clock', 17) +
    esc(o.when) +
    (kitchen && o.due
      ? ' · ' + Pizza.clock(o.due) + '<span data-due="' + o.due + '">' + elapsed(o.due) + '</span>'
      : '') +
    '</div>' +
    who +
    '<div class="dishlist">' +
    o.lines.map((l) => '<div><b>' + l.qty + ' × </b>' + esc(l.name) + '</div>').join('') +
    '</div>' +
    (o.note ? '<div class="notes">' + esc(o.note) + '</div>' : '') +
    (!kitchen
      ? '<div class="line"><b>' +
        money(o.total) +
        '</b><small>' +
        (o.paid ? 'Оплачено' : o.stage === 'cancel' ? 'Без оплаты' : 'Ожидается оплата') +
        '</small></div>'
      : '') +
    tools +
    extraActions(o, at) +
    tip +
    '</article>'
  )
}
function cashView() {
  const filtered = db.orders.filter((o) => archive === ['done', 'cancel', 'refund'].includes(o.stage))
  const rank = (o) => ({ late: 0, check: 1, ready: 2, wait: 3 })[o.stage] ?? 4
  const list = filtered
    .filter((o) => !filterOrder || o.stage === filterOrder)
    .sort((a, b) => (archive ? b.stamp - a.stamp : rank(a) - rank(b) || a.stamp - b.stamp))
  return (
    cashExtras() +
    '<div class="bar slim"><div class="seg">' +
    btn('archive:no', 'Текущие', !archive ? 'active' : '') +
    btn('archive:yes', 'Архив', archive ? 'active' : '') +
    '</div><select id="orderFilter" class="infield" aria-label="Этап"><option value="">Все статусы</option>' +
    Object.entries(Pizza.stages)
      .filter(([k]) => archive === ['done', 'cancel', 'refund'].includes(k))
      .map(
        ([k, n]) => '<option value="' + k + '" ' + (filterOrder === k ? 'selected' : '') + '>' + n + '</option>',
      )
      .join('') +
    '</select></div>' +
    '<p id="noTickets" hidden>Совпадений нет</p>' +
    (list.length
      ? '<div class="tickets">' + list.map((o) => stationOrder(o, 'cash')).join('') + '</div>'
      : boardEmpty('order', archive ? 'В этом разделе нет завершённых заказов' : 'Здесь появятся заявки из меню'))
  )
}
function kitchenView() {
  return (
    btn('sound', audioOn ? 'Звук включён' : 'Включить звук новых заказов', 'pill outline sound') +
    '<div class="lanes">' +
    ['queue', 'oven', 'ready']
      .map((s, i) => {
        const list = db.orders.filter((o) => o.stage === s && o.paid).sort((a, b) => Pizza.due(a) - Pizza.due(b))
        return (
          '<section><h3>' +
          ['Приняты', 'В печи', 'Готовы'][i] +
          ' <span>' +
          list.length +
          '</span></h3>' +
          (list.length ? list.map((o) => stationOrder(o, 'kitchen')).join('') : boardEmpty('cook', 'Пока пусто')) +
          '</section>'
        )
      })
      .join('') +
    '</div>'
  )
}
function driverView() {
  const list = db.orders.filter((o) => o.mode === 'delivery' && o.paid && ['ready', 'road'].includes(o.stage))
  return list.length
    ? '<div class="tickets">' + list.map((o) => stationOrder(o, 'courier')).join('') + '</div>'
    : boardEmpty('bike', 'Готовые заказы на доставку появятся здесь')
}
function review(o) {
  dialog(
    '<h2 id="diagTitle">Заявка №' +
      o.id +
      '</h2>' +
      bill(o) +
      '<h3>' +
      (o.pay === 'card' ? 'Платёж картой' : 'Перевод') +
      '</h3><p>' +
      (o.pay === 'card' ? 'Банковская операция' : 'Номер чека') +
      ' · ' +
      esc(o.proof) +
      '</p>' +
      notice(
        'Сверьте сумму, чек и зачисление' +
          (live
            ? ' в банке. Данные клиента сами по себе не подтверждают оплату.'
            : '. В демонстрации чек и платёж учебные.'),
      ) +
      '<form id="review"><input type="hidden" name="id" value="' +
      o.id +
      '"><label class="rowbtn"><input type="checkbox" required name="ok">Оплата получена, чек проверен</label><button class="pill primary full">Подтвердить и передать на кухню</button></form>',
  )
}
function stockView() {
  const v = rest()
  return (
    '<div class="bar slim"><div class="seg">' +
    btn('low:no', 'Всё', !onlyLow ? 'active' : '') +
    btn('low:yes', 'Заканчивается', onlyLow ? 'active' : '') +
    '</div>' +
    btn('log', ic('order', 18) + 'Журнал', 'pill outline') +
    '</div>' +
    '<p class="muted">Заявка резервирует ингредиенты. При передаче на кухню расход списывается один раз. Остатки влияют на доступность в меню.</p><div class="box stocklist"><div class="stockrow stockheader"><span>Позиция</span><span>Остаток</span><span>Резерв</span><span>Свободно</span><span></span></div>' +
    (Pizza.mat
      .map((n, i) =>
        onlyLow && !lowCount(v[i], i)
          ? ''
          : '<div class="stockrow"><b>' +
            esc(n) +
            '<small>' +
            Pizza.unit(i) +
            '</small></b><span>' +
            db.stock[i] +
            '</span><span>' +
            (db.stock[i] - v[i]) +
            '</span><span class="' +
            (lowCount(v[i], i) ? 'danger' : '') +
            '">' +
            v[i] +
            '</span>' +
            btn('adjust:' + i, ic('edit', 18), 'round soft', 'aria-label="Изменить остаток · ' + esc(n) + '"') +
            '</div>',
      )
      .join('') || boardEmpty('box', 'Все позиции в запасе')) +
    '</div>'
  )
}
function stockChange(i) {
  dialog(
    '<h2 id="diagTitle">' +
      esc(Pizza.mat[i]) +
      '</h2><p>Свободно ' +
      rest()[i] +
      ' ' +
      Pizza.unit(i) +
      '</p><form id="stock">' +
      '<input type="hidden" name="id" value="' +
      i +
      '"><input type="hidden" name="expected" value="' +
      db.stock[i] +
      '"><label class="field">Операция<select name="kind" required><option value="">Выберите операцию</option><option>Пересчёт</option><option>Поставка</option><option>Списание</option></select></label>' +
      textfield(
        'Количество (при пересчёте весь остаток), ' + Pizza.unit(i),
        'amount',
        '',
        '',
        'type="number" inputmode="numeric" min="0" max="100000" required',
      ) +
      textfield('Примечание', 'why', '', 'Необязательно', 'maxlength="58"') +
      '<button class="pill primary full">Провести</button></form>',
  )
}
function showLog() {
  dialog(
    '<h2 id="diagTitle">Движение остатков</h2>' +
      (!db.log.length
        ? boardEmpty('box', 'Журнал пуст')
        : db.log
            .slice(0, 100)
            .map(
              (l) =>
                '<div class="log"><b>' +
                esc(l.reason) +
                '</b> · ' +
                stamp(l.stamp) +
                l.diff
                  .map((q, i) =>
                    q
                      ? '<div class="line"><span>' +
                        esc(Pizza.mat[i]) +
                        '</span><b>' +
                        (q > 0 ? '+' : '') +
                        q +
                        ' ' +
                        Pizza.unit(i) +
                        '</b></div>'
                      : '',
                  )
                  .join('') +
                '</div>',
            )
            .join('')),
  )
}
function manageMenu() {
  return (
    btn('edit:' + db.items.length, ic('plus') + 'Добавить блюдо', 'pill primary') +
    '<p class="muted">Настройте цены, состав и расход на порцию. Без ингредиентов блюдо автоматически попадает в стоп-лист.</p><div class="box catalog">' +
    db.items
      .map(
        (p) =>
          '<div class="catrow">' +
          img(p.id, 'tiny') +
          '<div><b>' +
          esc(p.name) +
          '</b><small>' +
          (p.show ? (cap(p.id) ? 'Доступно до ' + cap(p.id) + ' шт.' : 'Нет ингредиентов') : 'Скрыто') +
          '</small></div><b>' +
          money(p.price) +
          '</b>' +
          btn('edit:' + p.id, ic('edit', 18), 'round soft', 'aria-label="Правка · ' + esc(p.name) + '"') +
          '</div>',
      )
      .join('') +
    '</div>'
  )
}
function editItem(i) {
  const p = db.items[i] || { id: i, name: '', price: '', group: 'Ещё', desc: '', show: true, recipe: {} }
  dialog(
    '<h2 id="diagTitle">Редактор меню</h2><form id="edit"><input type="hidden" name="id" value="' +
      i +
      '">' +
      textfield('Название', 'name', p.name, '', 'maxlength="60" required') +
      menuExtras(p) +
      textfield(
        'Цена, ₸',
        'price',
        p.price,
        '',
        'required type="number" inputmode="numeric" min="1" max="500000"',
      ) +
      '<label class="field">Состав<textarea rows="3" name="desc" maxlength="220">' +
      esc(p.desc) +
      '</textarea></label><label class="rowbtn"><input name="show" type="checkbox" ' +
      (p.show ? 'checked' : '') +
      '>Показывать в меню</label>' +
      '<details><summary>Расход на порцию</summary><p class="muted">Укажите ноль, если продукт не используется. Для новых позиций без рецептуры наличие контролируется вручную.</p>' +
      Pizza.mat
        .map(
          (n, j) =>
            '<label class="line recipe"><span>' +
            esc(n) +
            ', ' +
            Pizza.unit(j) +
            '</span><input type="number" min="0" max="50000" inputmode="numeric" name="r' +
            j +
            '" value="' +
            (p.recipe[j] || 0) +
            '" required></label>',
        )
        .join('') +
      '</details><button class="pill primary full">Сохранить</button></form>',
    'editmodal',
  )
}
function settingsView() {
  return (
    '<form class="box prefs" id="settings"><h3>Приём заказов</h3><label class="rowbtn"><input type="checkbox" name="open" ' +
    (db.settings.open ? 'checked' : '') +
    '>Принимать новые заказы</label><h3>Как заказывает гость</h3><div class="radios">' +
    radio(
      'wa',
      'chat',
      'Только WhatsApp',
      'Сайт формирует сообщение. Касса и склад остаются вне заказа.',
      policy(),
    ) +
    radio('both', 'gear', 'Оба варианта', 'Гость сам выберет WhatsApp или оформление на сайте.', policy()) +
    radio('system', 'cook', 'Только через сайт', 'Оплата, проверка чека, склад, кухня и выдача.', policy()) +
    '</div>' +
    textfield(
      'Стоимость доставки по городу, ₸',
      'delivery',
      db.settings.delivery,
      '',
      'type="number" min="0" max="30000" required',
    ) +
    '<label class="rowbtn"><input name="freeDelivery" type="checkbox" ' +
    (db.settings.freeDelivery ? 'checked' : '') +
    '>Бесплатная доставка</label>' +
    scheduleForm() +
    visualForm() +
    '<small>При нулевом тарифе без отметки о бесплатной доставке итог согласуется в WhatsApp до оплаты. ' +
    (live
      ? db.cards
        ? 'Подключён TipTop Pay.'
        : 'Банковский шлюз не подключён.'
      : 'Платежи работают только в тестовом режиме.') +
    '</small><button class="pill primary full">Сохранить настройки</button></form>' +
    (live ? '' : btn('reset', 'Сбросить демо в этом браузере', 'textbtn full'))
  )
}
async function teamAction(a, raw) {
  let id = +raw
  if (['sound', 'entry', 'assign', 'refund', 'undo', 'dateRange'].includes(a)) return doShift(a, raw)
  if (a === 'seed' && !live) {
    const p = db.items.find((p) => p.id < 9 && cap(p.id))
    if (!p || !db.settings.open || policy() === 'wa') throw Error('Включите приём через сайт и проверьте наличие')
    const delivery = db.settings.delivery || db.settings.freeDelivery
    const request = {
      type: 'new',
      mode: delivery ? 'delivery' : 'pickup',
      when: 'Как можно скорее',
      who: 'Тестовый гость',
      address: 'Демо, дом 42',
      phone: '+7 700 000 00 00',
      pay: 'manual',
      cart: { [p.id]: 1 },
      total: p.price + db.settings.delivery,
      note: '',
    }
    id = await mutate(request)
    await mutate({ type: 'proof', id, code: 'DEMO-' + id })
    archive = false
    filterOrder = ''
    go('team/cash')
    toast('Пример №' + id + ' · проверьте чек')
    return
  }
  if (a === 'review') return review(db.orders.find((o) => o.id === id))
  if (a === 'stop') {
    if (!confirm('Отменить неоплаченную заявку?')) return
    await mutate({ type: 'cancel', id })
  }
  if (a === 'reject') {
    return dialog(
      '<h2 id="diagTitle">Вернуть чек гостю</h2><form id="reject"><input type="hidden" name="id" value="' +
        id +
        '">' +
        textfield('Причина', 'reason', '', 'Например, не видна сумма', 'required maxlength="120"') +
        '<button class="pill primary full">Запросить повторно</button></form>',
    )
  }
  if (a === 'next') {
    const [n, from] = raw.split('-')
    await mutate({ type: 'advance', id: +n, from })
    toast(
      'Заказ №' +
        n +
        ' · ' +
        Pizza.stages[db.orders.find((o) => o.id === +n)?.stage || { road: 'done', ready: 'road' }[from]],
    )
  }
  if (a === 'archive') {
    archive = raw === 'yes'
    filterOrder = ''
  }
  if (a === 'low') onlyLow = raw === 'yes'
  if (a === 'adjust') return stockChange(id)
  if (a === 'log') return showLog()
  if (a === 'edit') return editItem(id)
  if (a === 'period') period = raw
  if (a === 'export') return exportSheet()
  if (a === 'logout') {
    await mutate({ type: 'logout' })
    return go('team')
  }
  if (
    a === 'reset' &&
    !live &&
    confirm('Удалить тестовые заказы, корзину, изменения цен и остатков в этом браузере?')
  ) {
    db = Pizza.fresh()
    cart = {}
    faves = []
    setDraft({})
    searchText = ''
    mode = 'pickup'
    archive = false
    filterOrder = ''
    onlyLow = false
    ;['cart', 'fav', 'mode'].forEach((k) => localStorage.removeItem(key + k))
    memory(dbkey, db)
    go('team/cash')
    return
  }
  render()
}
async function teamSubmit(f, d) {
  if (f.getAttribute('id') === 'login') {
    await mutate({ type: 'login', login: d.login, password: d.password })
    go('team')
    return
  }
  if (f.getAttribute('id') === 'review') {
    await mutate({ type: 'accept', id: +d.id })
    shut()
    render()
    toast('Чек проверен. Заказ №' + d.id + ' на кухне')
    return
  }
  if (f.getAttribute('id') === 'entry') {
    await mutate(readEntry())
    archive = false
    searchText = ''
    filterOrder = ''
  }
  if (['assign', 'refund', 'reject'].includes(f.getAttribute('id'))) {
    await mutate({ ...d, type: f.getAttribute('id'), id: +d.id, amount: +d.amount, restock: !!d.restock })
  }
  if (f.getAttribute('id') === 'edit') {
    const recipe = Object.fromEntries(Pizza.mat.map((_, i) => [i, +d['r' + i]]))
    const photo = d.discard ? '' : await photoValue(d.photo)
    await mutate({
      type: 'edit',
      id: +d.id,
      photo,
      weight: +d.weight,
      group: { Пиццы: 'pizza', Соусы: 'sauce' }[d.group] || d.group,
      nameKK: d.nameKK,
      descKK: d.descKK,
      price: +d.price,
      name: d.name,
      show: !!d.show,
      desc: d.desc,
      recipe,
    })
  }
  if (f.getAttribute('id') === 'stock') await mutate(confirmStock(f, d))
  if (f.getAttribute('id') === 'settings')
    await mutate({
      type: 'settings',
      logo: d.clearlogo ? '' : await photoValue(d.logo),
      cover: d.clearcover ? '' : await photoValue(d.cover),
      mode: d.pay,
      delivery: +d.delivery,
      freeDelivery: !!d.freeDelivery,
      schedule: scheduleValue(d),
      prep: +d.prep,
      open: !!d.open,
    })
  shut()
  render()
  toast('Изменения сохранены')
}
document.addEventListener('change', (e) => {
  if (e.target.id === 'orderFilter') {
    filterOrder = e.target.value
    render()
    $('#orderFilter')?.focus({ preventScroll: true })
  }
})
