'use strict'
let kk = new URLSearchParams(location.search).get('lang') === 'kk'
try {
  if (!location.search.includes('lang=')) kk = localStorage.getItem('pit:lang') === 'kk'
} catch {}
const tr = (ru, kz) => (kk && page !== 'team' ? kz : ru)
const kzNames = [
  'Маргарита',
  'Пепперони',
  'Жюльен',
  'Сицилия',
  'Төрт мезгіл',
  'Қос пепперони',
  'Ащы мексикалық',
  'Болоньезе',
  'Орташа ащы техас пиццасы',
  'Сарымсақты',
  'Ірімшікті',
  'Фирмалық',
  'Барбекю',
]
const kzDesc = [
  'Моцарелла, қызанақ, райхан және қызанақ тұздығы',
  'Пепперони, моцарелла және қызанақ тұздығы',
  'Тауық еті, қозықұйрық, ірімшік және кілегейлі тұздық',
  'Тауық еті, зәйтүн, қызанақ, бұрыш және қызыл пияз',
  'Пепперони, тауық еті, саңырауқұлақ, қызанақ және зәйтүн',
  'Екі есе көп пепперони, моцарелла және қызанақ тұздығы',
  'Сиыр еті, халапеньо, жүгері, чили және моцарелла',
  'Сиыр еті, қызанақ және ірімшік',
  'Сиыр еті, халапеньо, пияз, чеддер және барбекю тұздығы',
  'Сарымсақты тұздық',
  'Ірімшік тұздығы',
  'Фирмалық тұздық',
  'Барбекю тұздығы',
]
const initialPizza = Pizza.fresh().items
function nameOf(p) {
  return tr(p.name, p.nameKK || (initialPizza[p.id]?.name === p.name ? kzNames[p.id] : p.name))
}
function descOf(p) {
  return tr(p.desc, p.descKK || (initialPizza[p.id]?.desc === p.desc ? kzDesc[p.id] : p.desc))
}
function group(p) {
  return p.group || (p.id < 9 ? 'pizza' : 'sauce')
}
const groupLabel = (k) =>
  k === 'pizza'
    ? tr('Пиццы', 'Пиццалар')
    : k === 'sauce'
      ? tr('Соусы', 'Тұздықтар')
      : k === 'heart'
        ? tr('Избранное', 'Таңдаулы')
        : esc(k)
const active = () => Pizza.openAt(db.settings)
const unknownFee = () => mode === 'delivery' && !db.settings.delivery && !db.settings.freeDelivery
const phoneLink = () => '<a class="tel" href="tel:+' + WA + '">' + ic('phone', 17) + ' +7 701 130 72 22</a>'
const langBtn = () =>
  btn('lang', kk ? 'RU' : 'ҚАЗ', 'lang', 'aria-label="' + (kk ? 'Русский язык' : 'Қазақ тілі') + '"')
function scheduleText() {
  const st = db.settings
  if (!st.schedule)
    return tr(
      'График и время готовности уточните у пиццерии',
      'Жұмыс уақытын және қашан дайын болатынын пиццериядан сұраңыз',
    )
  const hours = st.schedule.split(',')[new Date(Date.now() + 18000000).getUTCDay()]
  return (
    (active() ? tr('Открыто', 'Ашық') : tr('Закрыто', 'Жабық')) +
    ' · ' +
    (hours === 'off' ? tr('сегодня выходной', 'бүгін демалыс') : esc(hours)) +
    (st.prep ? ' · ' + tr('от ', '') + st.prep + tr(' мин', ' мин бастап') : '')
  )
}
const closedHint = () =>
  notice(
    tr('Сейчас заказы не принимаем. Меню можно посмотреть.', 'Қазір тапсырыс қабылдамаймыз. Мәзірді көре аласыз.'),
  )
function dine() {
  const prices = db.items.filter((p) => p.show && group(p) === 'pizza' && cap(p.id)).map((p) => p.price)
  const image = db.settings.cover || ''
  const pizzaItems = db.items.filter((p) => group(p) === 'pizza' && p.show)
  const kilo = pizzaItems.length && pizzaItems.every((p) => p.weight === 1000)
  return (
    '<section class="poster"><div class="dinerCopy"><div class="dinerKicker"><i>✦</i> ' +
    tr('Шымкент · Ретро-кафе', 'Шымкент · Ретро-кафе') +
    ' <i>✦</i></div>' +
    '<h1>' +
    tr('Пицца', 'Пицца') +
    ' <em>42 см</em></h1><p>' +
    (kilo ? '1 кг · ' : '') +
    tr('В духе Америки 50-х', 'Американың 50-жылдары') +
    '</p>' +
    btn(
      'select',
      tr('Выбрать пиццу', 'Пицца таңдау') +
        (prices.length
          ? '<b>' + tr('от ' + money(Math.min(...prices)), money(Math.min(...prices)) + ' бастап') + '</b>'
          : ''),
      'orderPizza',
    ) +
    '</div><picture>' +
    (image ? '' : '<source media="(max-width:640px)" srcset="media/diner-640.webp">') +
    '<img src="' +
    esc(image || 'media/diner-1140.webp') +
    '" fetchpriority="high" alt="' +
    tr('Пепперони в стиле ретро', 'Ретро стиліндегі пепперони') +
    '"></picture>' +
    (live ? '' : '<span class="demoLabel">Демо</span>') +
    '<div class="checkEdge"></div></section>'
  )
}
function modalPrivacy() {
  dialog(
    '<h2 id="diagTitle">' +
      tr('Данные для заказа', 'Тапсырыс деректері') +
      '</h2><p>' +
      tr(
        'Имя, телефон, адрес и состав заказа нужны Pizza i Tochka для связи, приготовления и доставки. Для самовывоза адрес не нужен.',
        'Аты-жөніңіз, телефоныңыз, мекенжайыңыз бен тапсырыс құрамы байланыс, әзірлеу және жеткізу үшін қажет. Өзіңіз алып кетсеңіз, мекенжай қажет емес.',
      ) +
      '</p><p>' +
      (live
        ? tr(
            'Заказы на сайте видят уполномоченные сотрудники. По вопросам хранения и удаления данных свяжитесь с пиццерией.',
            'Сайттағы тапсырыстарды жауапты қызметкерлер көреді. Деректерді сақтау және жою туралы пиццериядан сұраңыз.',
          )
        : tr(
            'Это демо. Используйте только вымышленные данные. Тестовые заявки хранятся в этом браузере до очистки.',
            'Бұл демо. Тек ойдан шығарылған деректерді қолданыңыз. Сынақ тапсырыстары осы браузерде тазаланғанша сақталады.',
          )) +
      '</p><p>' +
      tr(
        'Черновик формы хранится в этой вкладке до очистки, закрытия вкладки или создания заказа на сайте. При открытии WhatsApp текст передаётся сервису, отправку вы подтверждаете сами.',
        'Пішін тазаланғанша, қойынды жабылғанша немесе сайтта тапсырыс берілгенше деректер осы қойындыда сақталады. WhatsApp ашылса, мәтін сол сервиске беріледі. Жіберуді өзіңіз растайсыз.',
      ) +
      '</p>' +
      phoneLink() +
      btn('wipe', tr('Очистить черновик', 'Жобаны тазалау'), 'pill outline full'),
  )
}
function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem('pit:draft') || '{}')
  } catch {
    return {}
  }
}
function setDraft(v) {
  draft = v
  try {
    sessionStorage.setItem('pit:draft', JSON.stringify(v))
  } catch {}
}
function saveForm() {
  const f = $('#checkout')
  if (f) setDraft({ ...draft, ...Object.fromEntries(new FormData(f)), consent: f.elements.consent.checked })
}
document.addEventListener('input', (e) => {
  if (!e.target.closest('#checkout')) return
  saveForm()
  e.target.removeAttribute('aria-invalid')
  const hint = $('#err-' + e.target.name)
  if (hint) hint.textContent = ''
})
function invalidField(f, k, txt) {
  const el = f.elements[k]
  el.setAttribute('aria-invalid', 'true')
  el.focus()
  el.scrollIntoView({ block: 'center' })
  $('#err-' + k).textContent = txt
}
function checkFields(f, d) {
  if (!d.who?.trim()) return invalidField(f, 'who', tr('Укажите имя', 'Атыңызды жазыңыз'))
  d.phone = Pizza.normalizePhone(d.phone)
  if (!d.phone)
    return invalidField(
      f,
      'phone',
      tr(
        'Нужен мобильный номер Казахстана. Например, 701 123 45 67',
        'Қазақстанның ұялы нөмірі қажет. Мысалы, 701 123 45 67',
      ),
    )
  if (mode === 'delivery' && d.address.trim().length < 5)
    return invalidField(f, 'address', tr('Укажите улицу и дом', 'Көше мен үй нөмірін көрсетіңіз'))
  if (!d.consent) return invalidField(f, 'consent', tr('Подтвердите согласие', 'Келісіміңізді растаңыз'))
  return true
}
function orderTime(n) {
  return Number(n)
    ? tr('К ', '') + Pizza.clock(Date.now() + Number(n) * 60000) + tr('', ' дейін')
    : tr('Как можно скорее', 'Мүмкіндігінше тез')
}
function timeOptions() {
  return [0, 30, 45, 60, 90, 120, 180, 240]
    .filter((n) => !n || n >= (db.settings.prep || 0))
    .map(
      (n) =>
        '<option value="' +
        n +
        '" ' +
        (+draft.minutes === n ? 'selected' : '') +
        '>' +
        (!n ? orderTime(n) : tr('Через ' + n + ' мин', n + ' минуттан кейін')) +
        '</option>',
    )
    .join('')
}
const entryField = (title, key, ph, attrs = '') =>
  textfield(title, key, draft[key] || '', ph, 'required ' + attrs + ' aria-describedby="err-' + key + '"') +
  '<span class="err" id="err-' +
  key +
  '" role="alert"></span>'
function orderForm() {
  if (!qtySum())
    return (
      back('cart', tr('Корзина', 'Себет')) +
      pendingOrder() +
      empty('bag', tr('Корзина пуста', 'Себет бос'), tr('Выберите блюда в меню.', 'Мәзірден таңдаңыз.'))
    )
  if (!active()) return back('menu', tr('Меню', 'Мәзір')) + closedHint()
  const ask = unknownFee(),
    wa = policy() !== 'system' || ask,
    bank = !ask && policy() !== 'wa',
    card = bank && (!live || db.cards)
  const pay =
    draft.pay === 'manual' && bank ? 'manual' : draft.pay === 'card' && card ? 'card' : wa ? 'wa' : 'manual'
  return (
    back('cart', tr('Корзина', 'Себет')) +
    '<h1>' +
    tr('Оформление', 'Тапсырыс беру') +
    '</h1><form novalidate id="checkout" class="twocol"><section class="box formbox">' +
    how() +
    (!live
      ? notice(
          tr(
            'Демо. Используйте вымышленные данные. Сообщение не отправится автоматически.',
            'Демо. Ойдан шығарылған деректерді қолданыңыз. Хабарлама автоматты түрде жіберілмейді.',
          ),
        ) + btn('autofill', tr('Заполнить тестовыми данными', 'Сынақ деректерін толтыру'), 'greenlink')
      : '') +
    entryField(tr('Имя', 'Атыңыз'), 'who', tr('Ваше имя', 'Атыңыз'), 'maxlength="52" autocomplete="given-name"') +
    entryField(
      tr('Телефон', 'Телефон'),
      'phone',
      '+7 7__ ___ __ __',
      'type="tel" maxlength="25" autocomplete="tel"',
    ) +
    (mode === 'delivery'
      ? entryField(
          tr('Адрес в Шымкенте', 'Шымкенттегі мекенжай'),
          'address',
          tr('Улица, дом, квартира', 'Көше, үй, пәтер'),
          'maxlength="180" autocomplete="street-address"',
        )
      : '<p class="address">' + ic('pin') + ' Шымкент, ' + tr(address, 'Түркістан көшесі, 2/2') + '</p>') +
    '<label class="field">' +
    tr('Когда приготовить', 'Қашан дайын болсын') +
    '<select name="minutes">' +
    timeOptions() +
    '</select></label>' +
    textfield(
      tr('Комментарий · необязательно', 'Ескерту · міндетті емес'),
      'note',
      draft.note || '',
      tr('Например, позвонить у подъезда', 'Мысалы, кіреберісте қоңырау шалу'),
      'maxlength="240"',
    ) +
    '<h3>' +
    tr('Способ заказа', 'Тапсырыс тәсілі') +
    '</h3><div class="radios">' +
    (wa
      ? radio(
          'wa',
          'chat',
          tr('Через WhatsApp', 'WhatsApp арқылы'),
          tr('Согласуйте сумму и отправьте чек в чате', 'Соманы келісіп, чекті чатқа жіберіңіз'),
          pay,
        )
      : '') +
    (card
      ? radio(
          'card',
          'card',
          tr('Банковская карта', 'Банк картасы') + (!live || db.bankTest ? ' · ' + tr('демо', 'демо') : ''),
          live ? 'TipTop Pay' : tr('Без номера карты и списаний', 'Карта нөмірінсіз, ақша алынбайды'),
          pay,
        )
      : '') +
    (bank
      ? radio(
          'manual',
          'order',
          tr('Перевод и чек', 'Аударым және чек'),
          tr('Реквизиты уточните у пиццерии в WhatsApp', 'Аударым деректерін WhatsApp арқылы сұраңыз'),
          pay,
        )
      : '') +
    '</div></section>' +
    '<aside class="box totals"><h3>' +
    tr('Ваш заказ', 'Тапсырысыңыз') +
    '</h3>' +
    Object.keys(cart)
      .map(
        (k) =>
          '<div class="line"><span>' +
          cart[k] +
          ' × ' +
          esc(nameOf(db.items[k])) +
          '</span><b>' +
          money(cart[k] * db.items[k].price) +
          '</b></div>',
      )
      .join('') +
    side() +
    '<div id="payhint"></div>' +
    notice(
      tr(
        'Заказ принимается после оплаты и проверки чека.',
        'Тапсырыс төлем жасалып, чек тексерілген соң қабылданады.',
      ),
    ) +
    '<label class="rowbtn consent"><input type="checkbox" required name="consent" aria-describedby="err-consent" ' +
    (draft.consent ? 'checked' : '') +
    '>' +
    tr('Согласен на обработку данных для заказа', 'Тапсырыс үшін деректерімді өңдеуге келісемін') +
    '</label><span role="alert" id="err-consent" class="err"></span>' +
    btn('privacy', tr('Как используются данные', 'Деректер қалай пайдаланылады'), 'greenlink') +
    '<button id="finish" class="pill primary full" type="submit"></button></aside></form>'
  )
}
function pendingOrder() {
  const o = db.orders.find((o) => o.stage === 'wait' || o.stage === 'check' || o.stage === 'late')
  return o
    ? action(
        'order/' + o.id,
        tr('Продолжить заказ', 'Тапсырысты жалғастыру') + ' №' + o.id + ' · ' + labelStage(o.stage),
        'pill forest resume',
      )
    : ''
}
function dock() {
  let old = $('.dock')
  if (old) old.remove()
  if (page === 'team') return
  document.body.classList.toggle('docked', false)
  if (!qtySum() || !active() || !['menu', 'favorite', 'cart'].includes(page)) return
  const ok = page === 'cart' && localQuote()
  if (page === 'cart' && !ok) return
  let label = ok ? tr('Оформить', 'Рәсімдеу') : tr('Корзина', 'Себет')
  document.body.classList.add('docked')
  $('.bnav').insertAdjacentHTML(
    'beforeend',
    action(
      ok ? 'checkout' : 'cart',
      '<span>' +
        label +
        ' · ' +
        qtySum() +
        '</span><strong>' +
        money(sum() + (mode === 'delivery' ? db.settings.delivery : 0)) +
        '</strong>',
      'dock',
    ),
  )
}
const lineTitle = (l) => (kk && page !== 'team' ? nameOf(db.items[l.id] || l) : l.name)
const labelStage = (k) =>
  tr(
    Pizza.stages[k],
    {
      wait: 'Төлем күтілуде',
      check: 'Чек тексерілуде',
      queue: 'Асүйде',
      oven: 'Пеште',
      ready: 'Дайын',
      road: 'Курьерде',
      done: 'Аяқталды',
      cancel: 'Бас тартылды',
      late: 'Тексеру қажет',
      refund: 'Ақша қайтарылды',
    }[k],
  )
const translateMap = {
  Уменьшить: 'Азайту',
  Увеличить: 'Көбейту',
  Сортировка: 'Сұрыптау',
  'Сначала дешевле': 'Арзаны алдымен',
  'Сначала дороже': 'Қымбаты алдымен',
  'Сначала неострые': 'Ащы емес алдымен',
  'По умолчанию': 'Әдепкі',
  'Все по 42 см': 'Барлығы 42 см',
  'Сейчас нет в наличии.': 'Қазір жоқ.',
  'Нет в наличии': 'Қазір жоқ',
  Закрыть: 'Жабу',
  'Добавить соус': 'Тұздық қосу',
  'В избранное': 'Таңдаулыға қосу',
  Избранное: 'Таңдаулы',
  Острая: 'Ащы',
  Среднеострая: 'Орташа ащы',
  'Здесь будут любимые блюда': 'Таңдаулы тағамдар осында болады',
  'Пока пусто': 'Әзірге бос',
  'Нажмите на сердечко рядом с пиццей или соусом.': 'Пицца немесе тұздық жанындағы жүректі басыңыз.',
  'Выберите другую категорию.': 'Басқа санатты таңдаңыз.',
  'В корзину': 'Себетке',
  Меню: 'Мәзір',
  Доставка: 'Жеткізу',
  Самовывоз: 'Өзіңіз алып кету',
  'Доставка и оплата': 'Жеткізу және төлем',
  Уточняется: 'Нақтыланады',
  'Без доставки': 'Жеткізусіз',
  Итого: 'Барлығы',
  Очистить: 'Тазалау',
  Корзина: 'Себет',
  'Корзина пуста': 'Себет бос',
  'Добавьте пиццу или соус из меню.': 'Мәзірден пицца немесе тұздық қосыңыз.',
  'К меню': 'Мәзірге',
  'Оформить заказ': 'Тапсырыс беру',
  'Заказать в WhatsApp': 'WhatsApp арқылы тапсырыс беру',
  'Проверьте доступность блюд.': 'Тағамдардың бар-жоғын тексеріңіз.',
  'Заказ принимается только после оплаты и проверки чека.':
    'Тапсырыс төлем жасалып, чек тексерілген соң ғана қабылданады.',
  Убрать: 'Алып тастау',
  Навигация: 'Бөлімдер',
  Заказы: 'Тапсырыстар',
  'Мои заказы': 'Тапсырыстарым',
  'Заказов пока нет': 'Тапсырыстар жоқ',
  'Здесь появятся заказы, оформленные на сайте в этом браузере.':
    'Осы браузерден сайт арқылы берген тапсырыстарыңыз осында көрінеді.',
  'Заказ не найден': 'Тапсырыс табылмады',
  'Проверьте номер и браузер.': 'Нөмірді және браузерді тексеріңіз.',
  'Повторить заказ': 'Тапсырысты қайталау',
  Добавить: 'Қосу',
  Бесплатно: 'Тегін',
  'за шт.': 'данасы',
  Дополнительно: 'Қосымша',
  Отдельно: 'Бөлек',
  'Отменить заявку': 'Өтінімнен бас тарту',
  'Заявка создана': 'Өтінім жасалды',
  Оплачено: 'Төленді',
  Карта: 'Карта',
  Перевод: 'Аударым',
  'Нет подтверждения': 'Расталмады',
  'Как можно скорее': 'Мүмкіндігінше тез',
  'Проверить оплату': 'Төлемді тексеру',
  'Тестовая карта': 'Сынақ картасы',
  'ДЕМО · БЕЗ СПИСАНИЯ': 'ДЕМО · АҚША АЛЫНБАЙДЫ',
  'Имитировать оплату': 'Сынақ төлемін жасау',
  'Показать отказ банка': 'Банк бас тартқан жағдайды көру',
  'Передать тестовый чек': 'Сынақ чегін жіберу',
  'В реальном заказе чек об оплате отправляется в WhatsApp. Здесь можно использовать тестовый чек.':
    'Нақты тапсырыста чек WhatsApp арқылы жіберіледі. Мұнда сынақ чегін қолданыңыз.',
  'Заявка на проверке. После подтверждения оплаты и чека кассир передаст заказ на кухню.':
    'Өтінім тексерілуде. Төлем мен чек расталған соң кассир тапсырысты асүйге жібереді.',
  'На проверку': 'Тексеруге',
  'Номер отправленного чека': 'Жіберілген чек нөмірі',
  'Номер чека': 'Чек нөмірі',
  'Написать в WhatsApp': 'WhatsApp-қа жазу',
  'Согласуйте перевод в WhatsApp и отправьте туда чек. Укажите ниже номер чека для сверки.':
    'Аударымды WhatsApp-та келісіп, чекті сол жерге жіберіңіз. Тексеру үшін төменге чек нөмірін енгізіңіз.',
  'Введите данные только на защищённой странице банка. После оплаты мы сверим сумму и статус.':
    'Деректерді банктің қорғалған бетіне ғана енгізіңіз. Төлемнен кейін сома мен мәртебені тексереміз.',
  'Заказ в WhatsApp': 'WhatsApp-тағы тапсырыс',
  'Проверьте текст. После оплаты приложите чек в чате.':
    'Мәтінді тексеріңіз. Төлемнен кейін чекті чатқа жіберіңіз.',
  'Демо. Откроется чат настоящей пиццерии. Не отправляйте тестовый заказ.':
    'Демо. Пиццерияның нақты чаты ашылады. Сынақ тапсырысын жібермеңіз.',
  'Открыть WhatsApp': 'WhatsApp ашу',
  'Скопировать текст': 'Мәтінді көшіру',
  'Банк отклонил тестовую оплату. Деньги не списаны. Можно повторить.':
    'Банк сынақ төлемін қабылдамады. Ақша алынбады. Қайталап көріңіз.',
  'Недостаточно на складе': 'Қоймада жеткіліксіз',
  'Добавлено в избранное': 'Таңдаулыға қосылды',
  'Убрано из избранного': 'Таңдаулыдан алынды',
  'В избранное': 'Таңдаулыға',
  Скопировано: 'Көшірілді',
  'Текст скопирован': 'Мәтін көшірілді',
}
function translateText(value) {
  if (!kk || page === 'team') return value
  const v = value.trim()
  const t =
    translateMap[v] ||
    v
      .replace(/^(В избранное|Добавить|В корзину) · /, (_, w) => translateMap[w] + ' · ')
      .replace(/^Блюда · /, 'Тағамдар · ')
      .replace(/^Заказ №/, 'Тапсырыс №')
      .replace(/за шт\./, 'данасы')
      .replace(/^Доступно /, 'Қолда бар ')
      .replace(' · в корзине ', ' · себетте ')
      .replace('Оплатить ', 'Төлеу ')
      .replace(/^К (\d\d:\d\d)$/, '$1 дейін')
  return value.replace(v, () => t)
}
function localize(scope) {
  if (!kk || page === 'team' || !scope) return
  const it = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT)
  while (it.nextNode()) {
    const n = it.currentNode
    if (n.parentNode.closest('pre,textarea,.person,.notes,[data-user]')) continue
    const v = translateText(n.nodeValue)
    if (v !== n.nodeValue) n.nodeValue = v
  }
  for (const el of scope.querySelectorAll('[aria-label],input[placeholder]'))
    for (const k of ['aria-label', 'placeholder'])
      if (el.hasAttribute(k)) el.setAttribute(k, translateText(el.getAttribute(k)))
}
function productImage(id, cls = '') {
  const p = db.items[id]
  if (p?.photo) return '<img alt="" class="food custom ' + cls + '" src="' + esc(p.photo) + '">'
  if (id > 12) return '<span class="food custom blank ' + cls + '">' + ic('shop', 36) + '</span>'
  return (
    '<span aria-hidden="true" class="food ' +
    cls +
    (id > 8 ? ' dip' : '') +
    '" style="background-position:' +
    (id > 8 ? ((id - 9) % 2) * 100 : (id % 3) * 50) +
    '% ' +
    (id > 8 ? Math.floor((id - 9) / 2) * 100 : Math.floor(id / 3) * 50) +
    '%"></span>'
  )
}
function canBuy(c) {
  if (!active() || !qtySum(c)) return false
  if (Object.keys(c).some((k) => !db.items[k] || c[k] > cap(k))) return false
  if (live && !db.items[0].recipe) {
    const needs = {}
    for (const [k, q] of Object.entries(c))
      for (const [i, v] of Object.entries(db.items[k].load || {})) needs[i] = (needs[i] || 0) + q * v
    return Object.values(needs).every((v) => v <= 1.0000001)
  }
  try {
    Pizza.quote(db, c, mode)
    return true
  } catch {
    return false
  }
}
function dealError() {
  return tr(
    'На весь заказ не хватает продуктов. Уменьшите количество.',
    'Барлық тапсырысқа өнім жетпейді. Саны аз болсын.',
  )
}
function holdLine(o) {
  if (o.stage === 'late')
    return notice(
      tr(
        'Оплата пришла после отмены. Свяжитесь с кассиром. Повторно платить не нужно.',
        'Ақша өтінім жойылған соң түсті. Кассирмен хабарласыңыз. Қайта төлемеңіз.',
      ),
    )
  if (o.stage === 'wait')
    return (
      '<p class="hold">' + tr('Резерв до ', 'Бронь мерзімі ') + stamp(o.until || o.stamp + Pizza.holdMs) + '</p>'
    )
  if (o.expired && !o.paid)
    return notice(
      tr(
        'Резерв истёк. Если деньги списаны, свяжитесь с кассиром до повторного заказа.',
        'Бронь мерзімі аяқталды. Ақша алынса, қайта тапсырыс бермес бұрын кассирге хабарласыңыз.',
      ),
    )
  return ''
}
function hoursInfo() {
  const st = db.settings
  const days = st.schedule?.split(',') || []
  return (
    '<p>' +
    scheduleText() +
    '</p>' +
    days
      .map(
        (t, i) =>
          '<div class="line"><b>' +
          tr(['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'][i], ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'][i]) +
          '</b>' +
          (t === 'off' ? tr('Выходной', 'Демалыс') : esc(t)) +
          '</div>',
      )
      .join('')
  )
}
function visitInfo() {
  dialog(
    '<h2 id="diagTitle">' +
      tr('Доставка и оплата', 'Жеткізу және төлем') +
      '</h2><h3>Pizza i Tochka</h3><p>Шымкент · ' +
      tr(address, 'Түркістан көшесі, 2/2') +
      '</p>' +
      linkout(
        'https://yandex.kz/maps/org/pitstsa_i_tochka/230497338978/',
        tr('Показать на карте', 'Картадан көру'),
        'greenlink',
      ) +
      hoursInfo() +
      '<h3>' +
      tr('Доставка', 'Жеткізу') +
      '</h3><p>' +
      (db.settings.freeDelivery
        ? tr('Бесплатно', 'Тегін')
        : db.settings.delivery
          ? money(db.settings.delivery)
          : tr(
              'Пиццерия уточнит стоимость и время в WhatsApp до оплаты.',
              'Пиццерия баға мен уақытты төлемге дейін WhatsApp арқылы нақтылайды.',
            )) +
      '</p><p>' +
      tr(
        'Оплатите после согласования суммы и отправьте чек в чат. Кассир подтвердит заказ.',
        'Соманы келісіп, төлем жасаған соң чекті чатқа жіберіңіз. Кассир тапсырысты растайды.',
      ) +
      '</p>' +
      phoneLink() +
      btn('privacy', tr('Данные для заказа', 'Тапсырыс деректері'), 'greenlink full'),
  )
}
