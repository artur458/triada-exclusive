// Запасной список товаров (на 29.12.2026). Основной список приходит из Uzum в products.json.
// [категория, название, цена, старая цена (или 0), код фото на Uzum, адрес товара на Uzum]
const PRODUCTS = [
  ['curtains', 'Римские шторы 1,12×1,75', 450000, 900000, 'dbmudeb6mlrs738rrn30', 'rimskie-shtory-112kh175-3611829'],
  ['pillows', 'Наволочки декоративные жаккардовые', 150000, 200000, 'dchcbjlgksqs73dlker0', 'navolochki-dekorativnye-zhakarda-3828243'],
  ['curtains', 'Шторы «Кораблик»', 200000, 400000, 'da22n961464l8lvmta3g', 'shtory-korablik-3221240'],
  ['pillows', 'Декоративные наволочки', 100000, 300000, 'dc84fr3f7bnc73cc6dvg', 'dekorativnye-navolochki-3751665'],
  ['table', 'Салфетки для сервировки стола', 250000, 300000, 'dcelpgj48nfc738ji9qg', 'salfetki-dlya-servirovki-stola-3807571'],
  ['seats', 'Подушка-сидушка на стул стёганая', 80000, 280000, 'dan7dbvvj3hq80c3376g', 'podushkasidushka-na-stul-styogannaya-3378537'],
  ['pillows', 'Декоративные наволочки 40×40', 55000, 80000, 'dchd9ns2pdmc73f7eo0g', 'dekorativnye-navolochki-40kh40-3828584'],
  ['table', 'Раннер на стол', 140000, 150000, 'd49nosmj76ohd6e16leg', 'ranner-na-stol-2103634'],
  ['pillows', 'Наволочка для декоративных подушек', 140000, 180000, 'd6gp2ijvgbklj92i5ecg', 'navolochka-dlya-dekorativnykh-podushek-2468044'],
  ['seats', 'Универсальный коврик', 130000, 250000, 'dbm6pbrgc6hc739b4okg', 'universalnyj-kovrik-3604274'],
  ['table', 'Грелка на чайник', 150000, 250000, 'dauh8ub4kamtgrh4i770', 'grelka-na-chajnik-3428470'],
  ['seats', 'Подушка на стул', 160000, 260000, 'da48m11e6ph0vlhqt470', 'podushka-na-stul-3239038'],
];

const $ = (s) => document.querySelector(s);
const money = (n) => n.toLocaleString('ru-RU') + ' сум';
const grid = $('#products');

// Запасной список выше показывается, пока нет products.json с товарами из Uzum.
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function category(title) {
  const t = title.toLowerCase();
  if (/штор|тюл|занавес/.test(t)) return 'curtains';
  if (/наволоч/.test(t)) return 'pillows';
  if (/салфет|раннер|скатерт|грелк/.test(t)) return 'table';
  if (/сидуш|коврик|подушк/.test(t)) return 'seats';
  return 'other';
}

let items = PRODUCTS.map(([cat, title, price, old, img, slug]) => ({
  cat, title, price, old, from: false,
  image: `https://images.uzum.uz/${img}/t_product_540_high.jpg`,
  url: `https://uzum.uz/ru/product/${slug}`,
}));
let current = 'all';
let limit = 12;

const more = document.createElement('button');
more.type = 'button';
more.className = 'btn btn--ghost more';
more.textContent = 'Показать ещё';
more.addEventListener('click', () => { limit += 12; render(current); });

function render(filter) {
  if (filter !== current) limit = 12;
  current = filter;
  const found = items.filter((p) => filter === 'all' || p.cat === filter);
  more.hidden = found.length <= limit;
  grid.innerHTML = found.slice(0, limit)
    .map((p, i) => `
      <a class="card" style="animation-delay:${(i % 12) * 60}ms" href="${escapeHtml(p.url)}" target="_blank" rel="noopener">
        <div class="card__img">
          ${p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.remove()">` : ''}
          ${p.old ? `<span class="badge">−${Math.round((1 - p.price / p.old) * 100)}%</span>` : ''}
        </div>
        <div class="card__body">
          <h3>${escapeHtml(p.title)}</h3>
          <p class="price">${p.from ? 'от ' : ''}${money(p.price)}${p.old ? `<s>${money(p.old)}</s>` : ''}</p>
          <span class="card__cta">Заказать на Uzum</span>
        </div>
      </a>`)
    .join('');
}
grid.after(more);

fetch('products.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((list) => {
    if (!Array.isArray(list) || !list.length) return;
    items = list.map((p) => ({
      cat: category(p.title), title: p.title, price: p.price, old: 0, from: p.from, image: p.image,
      url: `https://uzum.uz/ru/product/tovar-${Number(p.id)}`,
    }));
    render(current);
    const note = $('.note');
    if (note) note.textContent = 'Список товаров обновляется автоматически из нашего магазина на Uzum. Актуальная цена — на странице товара.';
  })
  .catch(() => {});

function setFilter(filter) {
  document.querySelectorAll('.chip').forEach((c) => {
    const active = c.dataset.filter === filter;
    c.classList.toggle('is-active', active);
    c.setAttribute('aria-pressed', active);
  });
  render(filter);
}
setFilter('all');
document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => setFilter(c.dataset.filter)));
document.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', () => setFilter(a.dataset.go)));

// Мобильное меню
const burger = $('#burger');
const nav = $('#nav');
function toggleMenu(open) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.addEventListener('click', () => toggleMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });

addEventListener('scroll', () => $('#header').classList.toggle('is-scrolled', scrollY > 10), { passive: true });

// Появление блоков при прокрутке
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Обратная связь: открываем Telegram с готовым текстом
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const text = `Здравствуйте! Меня зовут ${data.get('name')}.\nТелефон: ${data.get('phone')}\n${data.get('message')}`;
  navigator.clipboard?.writeText(text).catch(() => {});
  window.open('https://t.me/DinaFasahova?text=' + encodeURIComponent(text), '_blank', 'noopener');
  $('#status').textContent = 'Открываем Telegram. Нажмите там «Отправить». Если текст не подставился, вставьте его из буфера обмена.';
});

$('#year').textContent = new Date().getFullYear();
