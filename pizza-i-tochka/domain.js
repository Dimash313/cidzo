const Pizza = (() => {
  const names = [
    'Маргарита',
    'Пепперони',
    'Жульен',
    'Сицилия',
    'Четыре сезона',
    'Двойной пепперони',
    'Мексиканская острая',
    'Болоньезе',
    'Техасская среднеострая',
    'Чесночный',
    'Сырный',
    'Фирменный',
    'Барбекю',
  ]
  const descr = [
    'Моцарелла, томаты, базилик и томатный соус',
    'Пепперони, моцарелла и томатный соус',
    'Курица, шампиньоны, сыр и сливочный соус',
    'Курица, маслины, томаты, перец и красный лук',
    'Пепперони, курица, грибы, томаты и маслины',
    'Двойная порция пепперони, моцарелла и томатный соус',
    'Говядина, халапеньо, кукуруза, чили и моцарелла',
    'Мясное рагу из говядины, томаты и сыр',
    'Говядина, халапеньо, лук, чеддер и соус барбекю',
    'Чесночный соус',
    'Сырный соус',
    'Фирменный соус',
    'Соус барбекю',
  ]
  const costs = [2900, 3500, 3500, 3500, 3500, 3900, 3900, 3900, 3900, 150, 150, 150, 150]
  const mat = [
    'Основа 42 см',
    'Сыр',
    'Томатный соус',
    'Пепперони',
    'Томаты',
    'Шампиньоны',
    'Курица',
    'Сливочный соус',
    'Маслины',
    'Перец',
    'Лук',
    'Говядина',
    'Халапеньо',
    'Кукуруза',
    'Барбекю для пиццы',
    'Базилик',
    'Чили',
    'Коробка 42 см',
    ...names.slice(9).map((n) => n + ' · порции'),
  ]
  const unit = (i) => (i == 0 || i >= 17 ? 'шт' : 'г')
  const base = { 0: 1, 1: 210, 2: 100, 17: 1 }
  const recipes = [
    { 4: 130, 15: 6 },
    { 3: 130 },
    { 2: 0, 5: 140, 6: 130, 7: 100 },
    { 6: 90, 8: 40, 4: 60, 9: 50, 10: 25 },
    { 3: 50, 6: 60, 5: 60, 4: 60, 8: 35 },
    { 3: 260 },
    { 11: 130, 12: 40, 13: 60, 16: 6 },
    { 11: 210, 4: 90 },
    { 11: 140, 12: 25, 10: 45, 14: 50, 1: 230 },
  ]
  const stages = {
    wait: 'Ждём оплату',
    check: 'Проверка чека',
    queue: 'На кухне',
    oven: 'В печи',
    ready: 'Готово',
    road: 'У курьера',
    done: 'Завершён',
    cancel: 'Отменён',
    late: 'Нужна сверка',
    refund: 'Возвращён',
  }
  function fresh() {
    return {
      rev: 0,
      seq: 100,
      orders: [],
      log: [],
      settings: { mode: 'both', delivery: 0, open: true, schedule: '', prep: 0 },
      stock: mat.map((n, i) =>
        i === 0 ? 45 : i >= 17 ? 50 : [15, 16].includes(i) ? 200 : i === 1 ? 12000 : 3000,
      ),
      items: names.map((name, i) => ({
        id: i,
        group: i < 9 ? 'pizza' : 'sauce',
        name,
        desc: descr[i],
        price: costs[i],
        show: true,
        recipe: i < 9 ? { ...base, ...recipes[i] } : { [18 + i - 9]: 1 },
      })),
    }
  }
  const insist = (ok, msg = 'Проверьте данные') => {
    if (!ok) throw Error(msg)
  }
  function integer(n, min = 0, max = 1000000) {
    insist(Number.isSafeInteger(n) && n >= min && n <= max)
    return n
  }
  function str(s, len = 120, min = 0) {
    insist(typeof s === 'string' && s.trim().length >= min && s.length <= len)
    return s.trim()
  }
  const opt = (v, options) => {
    insist(options.includes(v))
    return v
  }
  function need(lines) {
    const amounts = mat.map(() => 0)
    for (const item of lines)
      for (const [id, amount] of Object.entries(item.recipe)) amounts[id] += amount * item.qty
    return amounts
  }
  const holdMs = 15 * 60000
  const local = (t) => new Date(t + 18000000)
  const clock = (t) => local(t).toISOString().slice(11, 16)
  function openAt(settings, now = Date.now()) {
    if (!settings.open) return false
    if (!settings.schedule) return true
    const days = settings.schedule.split(','),
      today = local(now).getUTCDay(),
      time = clock(now)
    function match(d, prev) {
      const [start, end] = (days[d] || '').split('-')
      if (!end) return false
      return prev ? start > end && time < end : start <= time && (start >= end || time < end)
    }
    return match(today, false) || match((today + 6) % 7, true)
  }
  function expire(s, now = Date.now()) {
    let changed = false
    for (const o of s.orders) {
      if (o.stage !== 'wait' || o.paid || now < (o.until || o.stamp + holdMs)) continue
      o.stage = 'cancel'
      o.expired = true
      o.history.push(['cancel', now])
      changed = true
    }
    if (changed) s.rev++
    return changed
  }
  function normalizePhone(input) {
    let v = String(input || '').replace(/[() +\-]/g, '')
    if (/^7\d{9}$/.test(v)) v = '7' + v
    if (!/^[78]7\d{9}$/.test(v)) return ''
    return '+7' + v.slice(1)
  }
  const due = (o) => o.due || o.stamp
  function available(s) {
    const v = s.stock.slice()
    for (const o of s.orders) if (['wait', 'check'].includes(o.stage)) o.need.forEach((n, i) => (v[i] -= n))
    return v
  }
  function capacity(item, v) {
    if (!item.show) return 0
    return Math.min(
      99,
      ...Object.entries(item.recipe)
        .filter(([, val]) => val > 0)
        .map(([id, n]) => Math.floor(v[id] / n)),
    )
  }
  function quote(s, cart, mode, now = Date.now()) {
    opt(mode, ['pickup', 'delivery'])
    insist(openAt(s.settings, now), 'Приём заказов приостановлен')
    insist(cart && typeof cart === 'object' && Object.keys(cart).length, 'Корзина пуста')
    const lines = Object.entries(cart).map(([id, q]) => {
      insist(String(Number(id)) === id)
      const it = s.items[integer(+id, 0, s.items.length - 1)]
      insist(it.show, it.name + ' сейчас недоступно')
      return { ...it, qty: integer(q, 1, 99) }
    })
    const counts = need(lines),
      free = available(s)
    insist(
      counts.every((n, i) => n <= free[i]),
      'Не хватает ингредиентов. Уменьшите количество или обновите корзину.',
    )
    const fee = mode === 'delivery' ? s.settings.delivery : 0
    return {
      lines: lines.map(({ id, name, price, qty, group }) => ({ id, name, price, qty, group })),
      need: counts,
      fee,
      total: lines.reduce((a, l) => a + l.price * l.qty, fee),
    }
  }
  function move(s, diff, reason, stamp) {
    diff.forEach((x, i) => (s.stock[i] += x))
    s.log.unshift({ reason, stamp, diff })
  }
  function checkPhoto(photo) {
    insist(
      typeof photo === 'string' &&
        (!photo || (/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(photo) && photo.length < 185000)),
      'Проверьте размер фотографии',
    )
    return photo
  }
  function update(s, p, { now = Date.now(), live = false } = {}) {
    expire(s, now)
    if (p.type === 'new' || p.type === 'entry') {
      const staff = p.type === 'entry'
      insist(staff || s.settings.mode !== 'wa', 'Доступен заказ в WhatsApp')
      const bill = quote(s, p.cart, p.mode, now)
      insist(p.mode === 'pickup' || bill.fee > 0 || s.settings.freeDelivery, 'Сначала согласуйте доставку')
      insist(p.total === bill.total, 'Цена изменилась. Проверьте итог заново.')
      let who = str(p.who, 52, 1),
        phone = normalizePhone(p.phone),
        address = p.mode === 'delivery' ? str(p.address, 180, 5) : ''
      insist(phone || (staff && p.mode === 'pickup'), 'Укажите телефон Казахстана с +7')
      let minutes = integer(p.minutes ?? 0, 0, 240)
      if (minutes) insist(minutes >= Number(s.settings.prep || 0), 'Выберите более позднее время')
      const due = now + (minutes || s.settings.prep || 0) * 60000
      const o = {
        ...bill,
        id: ++s.seq,
        stamp: now,
        history: [['wait', now]],
        who,
        phone,
        address,
        mode: p.mode,
        minutes,
        due,
        until: now + holdMs,
        when: minutes ? 'К ' + clock(due) : 'Как можно скорее',
        note: str(p.note || '', 240),
        pay: staff ? 'manual' : opt(p.pay, ['card', 'manual']),
        stage: 'wait',
        paid: false,
        proof: '',
        code: '',
        source: staff ? opt(p.source, ['WhatsApp', 'Телефон', 'Зал']) : 'Сайт',
        refunds: [],
        consentAt: !staff && p.consent ? now : null,
      }
      if (staff && p.code) {
        o.proof = str(p.code, 100, 2)
        o.stage = 'check'
        o.history.push(['check', now])
      }
      s.orders.unshift(o)
      return o.id
    }
    if (p.type === 'settings') {
      const schedule = str(p.schedule || '', 140)
      if (schedule)
        insist(
          schedule.split(',').length === 7 &&
            schedule.split(',').every((v) => /^(off|([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d)$/.test(v)),
          'Проверьте расписание',
        )
      s.settings = {
        cover: checkPhoto(p.cover ?? s.settings.cover ?? ''),
        logo: checkPhoto(p.logo ?? s.settings.logo ?? ''),
        mode: opt(p.mode, ['wa', 'both', 'system']),
        freeDelivery: !!p.freeDelivery,
        delivery: p.freeDelivery ? 0 : integer(p.delivery, 0, 30000),
        open: !!p.open,
        schedule,
        prep: integer(p.prep || 0, 0, 180),
      }
      return
    }
    if (p.type === 'edit') {
      if (p.id === s.items.length) {
        insist(s.items.length < 100)
        s.items.push({ id: p.id, recipe: {} })
      }
      const item = s.items[integer(p.id, 0, s.items.length - 1)]
      const photo = p.photo ?? item.photo ?? ''
      checkPhoto(photo)
      const group = str(p.group || item.group || (item.id < 9 ? 'pizza' : 'sauce'), 30, 1)
      Object.assign(item, {
        group,
        photo,
        weight: integer(p.weight ?? item.weight ?? 0, 0, 20000),
        nameKK: str(p.nameKK ?? item.nameKK ?? '', 60),
        descKK: str(p.descKK ?? item.descKK ?? '', 220),
      })
      const recipe = {}
      for (const [key, v] of Object.entries(p.recipe || item.recipe)) {
        integer(+key, 0, mat.length - 1)
        insist(String(+key) === key)
        if (v) recipe[key] = integer(v, 1, 50000)
      }
      insist(
        (item.id >= 13 && group !== 'pizza') || Object.keys(recipe).length,
        'Укажите расход хотя бы одного ингредиента',
      )
      Object.assign(item, {
        price: integer(p.price, 1, 500000),
        name: str(p.name, 60, 1),
        desc: str(p.desc, 220),
        show: !!p.show,
        recipe,
      })
      return
    }
    if (p.type === 'count') {
      const i = integer(p.id, 0, mat.length - 1),
        v = integer(p.value, 0, 1000000)
      insist(p.expected === s.stock[i], 'Остаток изменился. Повторите пересчёт')
      insist(v >= s.stock[i] - available(s)[i], 'Часть остатка в резерве')
      move(
        s,
        mat.map((_, x) => (x === i ? v - s.stock[i] : 0)),
        'Пересчёт · ' + str(p.reason, 80, 1),
        now,
      )
      return
    }
    if (p.type === 'stock') {
      const i = integer(p.id, 0, mat.length - 1),
        v = integer(p.delta, -100000, 100000)
      insist(v && available(s)[i] + v >= 0, 'Нельзя списать больше свободного остатка')
      move(
        s,
        mat.map((_, x) => (x === i ? v : 0)),
        str(p.reason, 80, 1),
        now,
      )
      return
    }
    const o = s.orders.find((v) => v.id === p.id)
    insist(o, 'Заказ не найден')
    const was = o.stage
    function set(next) {
      o.stage = next
      o.history.push([next, now])
    }
    if (p.type === 'bank' && !o.paid && o.pay === 'card' && ['wait', 'cancel'].includes(was)) {
      insist(!live || p.verified === true, 'Платёж пока не подтверждён')
      o.proof = str(p.code, 100, 2)
      o.paid = true
      o.paidAt = now
      set(was === 'wait' ? 'check' : 'late')
    } else if (p.type === 'proof' && o.pay === 'manual' && was === 'wait') {
      o.proof = str(p.code, 100, 2)
      set('check')
    } else if (p.type === 'reject' && was === 'check' && !o.paid) {
      o.rejectReason = str(p.reason || 'Проверьте сумму и номер чека', 120, 1)
      o.until = now + holdMs
      o.proof = ''
      set('wait')
    } else if (p.type === 'cancel' && ['wait', 'check'].includes(was) && !o.paid && !o.invoice) {
      set('cancel')
    } else if (p.type === 'accept' && was === 'check') {
      insist(o.proof && (o.pay === 'manual' || o.paid), 'Платёж ещё не подтверждён')
      o.paid = true
      o.paidAt = o.paidAt || now
      move(
        s,
        o.need.map((n) => -n),
        'Заказ №' + o.id,
        now,
      )
      o.used = true
      set('queue')
    } else if (p.type === 'refund') {
      insist(o.paid && was !== 'refund', 'Возврат недоступен')
      const remaining = o.total - (o.refunded || 0)
      const amount = integer(p.amount, 1, remaining),
        reference = str(p.reference, 80, 2)
      insist(!s.orders.some((x) => x.refunds?.some((r) => r.reference === reference)), 'Такой возврат уже учтён')
      const full = remaining === amount
      if (was === 'late' || was === 'check') insist(full, 'Сначала верните всю сумму')
      o.refunded = (o.refunded || 0) + amount
      ;(o.refunds ||= []).push({
        stamp: now,
        amount,
        reference,
        reason: str(p.reason, 150, 2),
        restock: !!(full && p.restock && o.used),
      })
      if (full) {
        if (o.used && p.restock) move(s, o.need, 'Возврат №' + o.id, now)
        set('refund')
      }
    } else if (p.type === 'assign' && ['ready', 'road'].includes(was) && o.mode === 'delivery') {
      o.driver = str(p.driver, 52, 1)
    } else if (p.type === 'undo' && ['ready', 'oven'].includes(was) && was === p.from && !o.driver) {
      set(was === 'ready' ? 'oven' : 'queue')
    } else if (p.type === 'advance' && was === p.from && o.paid) {
      const next = { queue: 'oven', oven: 'ready', ready: o.mode === 'pickup' ? 'done' : 'road', road: 'done' }[
        was
      ]
      insist(next, 'Этап уже завершён')
      set(next)
    } else throw Error('Этот шаг недоступен. Проверьте статус заказа.')
    return o.id
  }
  function apply(input, p, opts) {
    const s = structuredClone(input)
    const id = update(s, p, opts)
    s.rev++
    return { state: s, id }
  }
  return {
    fresh,
    apply,
    expire,
    openAt,
    normalizePhone,
    holdMs,
    clock,
    due,
    mat,
    unit,
    stages,
    capacity,
    available,
    quote,
    insist,
  }
})()
if (typeof module !== 'undefined') module.exports = Pizza
