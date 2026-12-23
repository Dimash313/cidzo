'use strict'
let plan = { count: 4, budget: 12000, cat: 0, seed: 0 },
  proposal = null
function party() {
  const choices = [0, 1, 2, 3, 4, 7]
    .map((k) =>
      btn(
        'prefer:' + k,
        k ? label(categories[k]) : t('Микс|Аралас'),
        'pill ' + (plan.cat === k ? 'active' : ''),
      ),
    )
    .join('')
  return (
    sec('На компанию|Бірге таңдау') +
    `<div class="columns">
 <section class="panel stack"><h3>${t('Соберите свой сет|Өз сетіңізді құрастырыңыз')}</h3>
 <div class="pair"><b>${t('Сколько вас?|Неше адам?')}</b>${stepper(plan.count, 'guests')}</div>
 <form id="party" class="stack">${field('Общий бюджет, ₸|Жалпы сома, ₸', 'budget', plan.budget, 'required min="500" max="500000" step="1" inputmode="numeric"', 'number')}
 <div class="flex">${choices}</div><button class="btn primary">${ico('Sparkles') + t('Подобрать блюда|Тағамдарды таңдау')}</button></form>
 <small>${t('Ориентир по порциям. Пицца рассчитана на двоих, сет на 2–3 гостей. Доставка считается отдельно.|Пицца екі адамға, сет 2–3 адамға есептеледі. Жеткізу бөлек.')}</small></section>
 <section class="panel stack accent"><h2>${t('Каждый выбирает сам|Әркім өзі таңдайды')}</h2><p>${t('Поделитесь ссылкой с друзьями. Соберите выбор каждого в одном заказе.|Достарыңызға сілтеме жіберіңіз. Бәрінің таңдауын бір тапсырысқа жинаңыз.')}</p>${link('#together', ico('UsersRound') + t('Общая корзина|Ортақ себет'), 'btn white')}</section></div><section id="ideas"></section>`
  )
}
function showProposal(regen = true) {
  if (regen)
    proposal = bundle(db.items, plan.count, plan.budget, plan.cat, plan.seed).map((id) => buildLine({ id }))
  const cost = sum(proposal)
  $('#ideas').innerHTML =
    '<div class="panel stack">' +
    (proposal.length
      ? `<div class="pair"><h3>${t('Ваш сет|Сіздің сетіңіз')}</h3>${btn('shuffle', ico('Shuffle', 18) + t('Другой вариант|Басқа нұсқа'), 'soft')}</div>
 ${proposal.map((l, j) => btn('swap:' + j, food(item(l.id)) + '<span>' + label(l.n) + '</span><b>' + money(l.price) + '</b>' + ico('RefreshCw', 17), 'match')).join('')}
 ${moneyRow('На одного гостя|Бір адамға', '≈ ' + money(Math.round(cost / plan.count)))}${btn('bundle', ico('ShoppingBag') + t('Добавить весь сет|Сетті қосу') + ' · ' + money(cost), 'btn primary')}`
      : empty(
          'Wallet',
          'Не хватает бюджета|Қаражат жеткіліксіз',
          'Увеличьте сумму или выберите микс|Соманы арттырыңыз немесе аралас мәзірді таңдаңыз',
        )) +
    '</div>'
}
function swap(j) {
  const l = proposal[j],
    max = plan.budget - sum(proposal) + l.price
  const list = db.items.filter(
    (i) => i.id !== l.id && i.c === item(l.id).c && i.p <= max && i.active && i.c !== 7,
  )
  pop(
    t('Замена блюда|Тағамды ауыстыру'),
    list.length
      ? list
          .map((i) =>
            btn('replace:' + j + ':' + i.id, food(i) + label(i.n) + '<b>' + money(i.p) + '</b>', 'match'),
          )
          .join('')
      : empty(
          'Wallet',
          'Нет подходящей замены|Баламасы табылмады',
          'Попробуйте другой сет или бюджет|Басқа сет не сома таңдаңыз',
        ),
  )
}
const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(14)), (x) => x.toString(16).padStart(2, '0')).join('')
const base = () => new URL('./', location.href).href
function groupView() {
  let g = u.group
  if (!g)
    return (
      sec('Общая корзина|Ортақ себет') +
      '<div class="panel stack compact"><h3>' +
      t('Кто заказывает?|Кім тапсырыс береді?') +
      '</h3><p>' +
      t(
        'Вы получите ссылку для друзей. У каждого будет своя часть заказа.|Достарыңызға сілтеме алыңыз. Әркім өзіне тапсырыс береді.',
      ) +
      '</p>' +
      btn('create', ico('UsersRound') + t('Создать общую корзину|Ортақ себет құру'), 'btn primary') +
      '</div>'
    )
  let invite = base() + '#join/' + g.id
  const parts = g.host ? u.cart.filter((l) => l.owner) : u.cart,
    desc = g.host
      ? connected
        ? 'Отправьте ссылку друзьям. Их выбор появится здесь после подтверждения. Не закрывайте группу до оформления.'
        : 'Поделитесь приглашением. Друзья пришлют ответные ссылки. Откройте их здесь на своём устройстве, чтобы объединить заказы.'
      : 'Соберите свой заказ, затем вернитесь сюда и передайте его организатору.'
  return (
    sec('Общая корзина|Ортақ себет') +
    '<div class="columns"><section class="panel stack"><h3>' +
    t(g.host ? 'Вы организатор|Сіз ұйымдастырушысыз' : 'Вы участник|Сіз қатысушысыз') +
    '</h3><p>' +
    t(
      desc +
        '|' +
        (g.host
          ? connected
            ? 'Сілтеме жіберіңіз. Достардың таңдауы осында көрінеді.'
            : 'Сілтемемен бөлісіп, достарыңыздың жауап сілтемелерін осы құрылғыда ашыңыз.'
          : 'Мәзірден таңдап, осы жерден ұйымдастырушыға жіберіңіз.'),
    ) +
    '</p>' +
    (g.host
      ? btn('invite', ico('Copy', 18) + t('Копировать приглашение|Шақыруды көшіру'), 'btn primary') +
        btn('local', ico('UserRoundPlus', 17) + t('Добавить друга здесь|Дос қосу'), 'btn') +
        (connected ? btn('sync', ico('RefreshCw') + t('Обновить|Жаңарту'), 'soft') : '')
      : field('Имя или псевдоним|Есім', 'guest', g.guest || '', 'maxlength="22"') +
        btn(
          'contribute',
          ico('Share2') +
            t(
              connected
                ? 'Передать заказ|Тапсырысты жіберу'
                : 'Скопировать ответную ссылку|Жауап сілтемесін көшіру',
            ),
          'btn primary',
        )) +
    menuLink() +
    btn('leave', t('Завершить совместный выбор|Бірге таңдауды аяқтау'), 'soft') +
    '</section><section class="panel stack"><h3>' +
    t('Участники|Қатысушылар') +
    '</h3><div id="shares">' +
    groupTotals() +
    '</div>' +
    link('#cart', t('К заказу|Тапсырысқа') + ico('ShoppingBag'), 'btn primary') +
    '</section></div>'
  )
}
function groupTotals() {
  let names = [...new Set(u.cart.map((l) => l.owner))]
  return (
    names
      .map(
        (n) =>
          '<div class="stack">' +
          moneyRow(n || 'Мой выбор|Менің таңдауым', money(sum(u.cart.filter((l) => l.owner === n)))) +
          '<small>' +
          u.cart
            .filter((l) => l.owner === n)
            .map((l) => l.q + ' × ' + label(l.n))
            .join(', ') +
          '</small></div>',
      )
      .join('') +
    '<hr>' +
    moneyRow('Всего|Барлығы', money(sum(u.cart)))
  )
}
function addByName() {
  pop(
    t('Добавить участника|Қатысушы қосу'),
    '<form id="local" class="stack">' +
      field('Имя|Аты', 'name', '', 'required maxlength="22"') +
      select(
        'Блюдо|Тағам',
        'food',
        Object.fromEntries(db.items.filter((i) => i.active).map((i) => [i.id, t(i.n) + ' · ' + money(i.p)])),
        2,
      ) +
      field('Количество|Саны', 'qty', 1, 'required min="1" max="20"', 'number') +
      '<button class="btn primary">' +
      t('Добавить|Қосу') +
      '</button></form>',
  )
}
function compactShare() {
  return { who: u.group.guest, key: u.group.key, rows: u.cart.map((l) => [l.id, l.q, +l.size, l.add]) }
}
function decodePart(body) {
  if (
    !body ||
    !Array.isArray(body.rows) ||
    !body.rows.length ||
    body.rows.length > 35 ||
    !body.who ||
    typeof body.who !== 'string' ||
    body.who.length > 22 ||
    !/^[a-f0-9]{28}$/.test(body.key)
  )
    throw Error()
  if (
    !body.who.trim() ||
    /[\u0000-\u001f|]/.test(body.who) ||
    body.rows.some(
      (row) =>
        !Array.isArray(row) ||
        row.length !== 4 ||
        !Number.isSafeInteger(row[0]) ||
        !Number.isInteger(row[1]) ||
        row[1] < 1 ||
        row[1] > 99 ||
        ![0, 1].includes(row[2]) ||
        !Array.isArray(row[3]) ||
        row[3].length > 8 ||
        row[3].some((n) => !Number.isInteger(n) || n < 1 || n > 15 || n % 2 === 0),
    )
  )
    throw Error()
  const lines = body.rows.map(([id, q, size, add]) => buildLine({ id, q, size, add }, body.who))
  if (lines.some((l) => !l)) throw Error()
  return lines.map((l) => ({ ...l, source: body.key }))
}
function importPart(body) {
  const parts = decodePart(body)
  u.cart = u.cart.filter((l) => l.source !== body.key).concat(parts)
  save()
}
function openReturn() {
  try {
    const [id, ...chunks] = sub.split('/'),
      payload = chunks.join('/')
    if (!u.group?.host || u.group.id !== id || payload.length > 12000) throw Error()
    const body = JSON.parse(decodeURIComponent(atob(payload)))
    const lines = decodePart(body)
    pop(
      t('Объединить заказы?|Біріктіресіз бе?'),
      '<div class="stack">' +
        linesView(lines) +
        btn('import', t('Подтвердить|Растау') + ' · ' + money(sum(lines)), 'btn primary') +
        '</div>',
    )
    $('dialog').querySelector('[data-do=import]').onclick = () => {
      importPart(body)
      closePop()
      go('together')
    }
  } catch {
    toast('Откройте ссылку в браузере организатора|Ұйымдастырушының браузерінде ашыңыз')
  }
}
async function sendPart() {
  const name = $('[name=guest]').value.trim()
  if (!name || !u.cart.length) return toast('Укажите имя и добавьте блюда|Есім мен тағамды көрсетіңіз')
  u.group.guest = name
  save()
  try {
    const body = compactShare()
    decodePart(body)
    if (!connected)
      return copyText(
        base() + '#reply/' + u.group.id + '/' + btoa(encodeURIComponent(JSON.stringify(body))),
        t('Ссылка скопирована. Отправьте организатору|Ұйымдастырушыға сілтемені жіберіңіз'),
      )
    let r = await fetch('./api/groups/' + u.group.id, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!r.ok) throw Error()
    toast('Ваш выбор передан|Жіберілді')
  } catch {
    toast('Не удалось передать заказ. Проверьте ссылку|Сілтемені тексеріңіз')
  }
}
async function syncGroup(manual = false) {
  const g = u.group
  if (!connected || !g?.host) return
  try {
    const r = await fetch('./api/groups/' + g.id + '?after=' + (g.rev || 0), {
      cache: 'no-store',
      headers: { Authorization: 'Bearer ' + g.key },
    })
    if (!r.ok) throw Error()
    const list = await r.json()
    if (g !== u.group || page !== 'together') return
    if (!list.length && manual) toast('Новых ответов нет|Жаңа жауап жоқ')
    let skipped = false
    for (const row of list) {
      if (row.rev <= (g.rev || 0)) continue
      try {
        importPart(row.body)
      } catch {
        skipped = true
      }
      g.rev = row.rev
    }
    if (list.length) {
      save()
      render()
      toast(
        skipped ? 'Часть блюд недоступна|Кейбір тағамдар қолжетімсіз' : 'Корзина обновлена|Себет жаңартылды',
      )
    }
  } catch {
    if (manual) toast('Группа недоступна|Топ ашылмады')
  }
}
async function createGroup() {
  const g = { host: true, id: token(), key: token(), rev: 0 }
  if (connected) {
    try {
      const r = await fetch('./api/groups/' + g.id, {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + g.key },
      })
      if (!r.ok) throw Error()
    } catch {
      return toast('Сервис недоступен|Сервис қолжетімсіз')
    }
  }
  u.group = g
  save()
  render()
}
