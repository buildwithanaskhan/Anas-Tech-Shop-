const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const money = n => 'PKR ' + n.toLocaleString('en-PK');
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

const FILTERS = [
  { id: 'all', label: 'All' }, { id: 'laptop', label: 'Laptops' }, { id: 'phone', label: 'Smartphones' },
  { id: 'audio', label: 'Headphones' }, { id: 'watch', label: 'Smartwatches' }, { id: 'camera', label: 'Cameras' }
];

const CATEGORIES = [
  { name: 'Laptop', items: 120, img: 'Laptop Front Image.png', f: 'laptop' },
  { name: 'Smartphones', items: 250, img: 'Galaxy S26 Front.png', f: 'phone' },
  { name: 'Headphones', items: 89, img: 'Sony WH-1000XM6.png', f: 'audio' },
  { name: 'Smartwatches', items: 67, img: 'Apple Watch Ultra 2.png', f: 'watch' },
  { name: 'Accessories', items: 312, img: 'Samsung Galaxy Buds3 Pro.png', f: 'audio' },
  { name: 'Cameras', items: 57, img: 'Sony A1 II.png', f: 'camera' }
];

const PRODUCTS = [
  { id: 1, name: 'Apple MacBook Pro', cat: 'laptop', img: 'Laptop Front Image.png', price: 225000, old: 245000, reviews: 128, badge: 'Best Seller' },
  { id: 2, name: 'Samsung Galaxy S26', cat: 'phone', img: 'Galaxy S26 Front.png', price: 458999, old: 509999, reviews: 98 },
  { id: 3, name: 'Sony WH-1000XM6', cat: 'audio', img: 'Sony WH-1000XM6.png', price: 89999, old: 99999, reviews: 79, badge: 'Best Seller' },
  { id: 4, name: 'ASUS ROG Strix SCAR 18', cat: 'laptop', img: 'ASUS ROG Strix SCAR 18 (2026).png', price: 1852499, old: 1949999, reviews: 96 },
  { id: 5, name: 'Apple Watch Ultra 2', cat: 'watch', img: 'Apple Watch Ultra 2.png', price: 124999, old: 139999, reviews: 81 },
  { id: 6, name: 'Sony A1 II', cat: 'camera', img: 'Sony A1 II.png', price: 139499, old: 169999, reviews: 68, badge: 'Best Seller' }
];

const BRANDS = ['Apple', 'SΛMSUNG', 'ASUS', 'DELL', 'HP', 'SONY', 'LOGITECH'];

const REVIEWS = [
  { name: 'Ali Khan', img: 'User 1.jpg', tag: 'Dell XPS 13', icon: 'ri-shopping-bag-line', glow: 'rgba(196,84,84,.45)',
    text: 'Exceptional service from start to finish. The website exceeded my expectations with its clean design, speed and functionality. Highly recommended!' },
  { name: 'Ayan Khan', img: 'Ayan boy.png', tag: 'Top Rated Customer', icon: 'ri-vip-crown-fill', glow: 'rgba(110,237,125,.5)', gold: true,
    text: 'As a loyal customer, I always receive top-quality products and excellent service. Fast delivery, great support and a smooth experience every time.' },
  { name: 'Harsh Vandana Sharma', img: 'User 2.jpg', tag: 'Samsung Galaxy S24', icon: 'ri-shopping-bag-line', glow: 'rgba(98,177,237,.5)',
    text: 'Excellent service and fast delivery. Love my Samsung Galaxy S24. Highly recommended!' }
];

let cart = store.get('at-cart', {});
let wish = store.get('at-wish', []);
let filter = 'all';
let query = '';

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}

$('#catGrid').innerHTML = CATEGORIES.map(c => `
  <a href="#products" class="cat reveal" data-filter="${c.f}">
    <img src="${c.img}" alt="${c.name}" loading="lazy">
    <div><h3>${c.name}</h3><p>${c.items} items</p></div>
  </a>`).join('');

$('#filters').innerHTML = FILTERS.map(f =>
  `<button class="chip${f.id === 'all' ? ' active' : ''}" role="tab" data-filter="${f.id}">${f.label} <small>${f.id === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === f.id).length}</small></button>`).join('');

$('#brandTrack').innerHTML = [...BRANDS, ...BRANDS].map(b => `<span>${b}</span>`).join('');

$('#reviewGrid').innerHTML = REVIEWS.map(r => `
  <article class="review reveal${r.gold ? ' gold' : ''}" style="--glow:${r.glow}">
    <img src="${r.img}" alt="${r.name}" loading="lazy">
    <div class="stars">★★★★★</div>
    <h3>${r.name}</h3>
    <p class="ok"><i class="ri-shield-check-fill"></i> Verified buyer</p>
    <hr>
    <p class="txt">${r.text}</p>
    <span class="tagbtn"><i class="${r.icon}"></i> ${r.tag}</span>
  </article>`).join('');

let sort = 'featured';
const disc = p => Math.round((1 - p.price / p.old) * 100);

function renderProducts() {
  const q = query.trim().toLowerCase();
  const list = PRODUCTS.filter(p => (filter === 'all' || p.cat === filter) && (!q || p.name.toLowerCase().includes(q)));
  const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, disc: (a, b) => disc(b) - disc(a) }[sort];
  if (by) list.sort(by);

  $('#productGrid').innerHTML = list.map(p => {
    const on = wish.includes(p.id);
    return `
    <article class="card">
      <div class="card-top">
        <span class="badge${p.badge ? '' : ' sale'}">${p.badge || '-' + disc(p) + '%'}</span>
        <button class="wish${on ? ' on' : ''}" data-wish="${p.id}" aria-pressed="${on}" aria-label="Save ${p.name} to wishlist">
          <i class="${on ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
        </button>
      </div>
      <div class="card-img"><img src="${p.img}" alt="${p.name}" width="300" height="190" loading="lazy" decoding="async"></div>
      <h3>${p.name}</h3>
      <p class="meta"><span class="stars" aria-hidden="true">★★★★★</span> ${p.reviews} reviews</p>
      <div class="price"><b>${money(p.price)}</b><s>${money(p.old)}</s></div>
      <p class="save">You save ${money(p.old - p.price)} (${disc(p)}%)</p>
      <p class="stock"><i class="ri-checkbox-circle-fill"></i> In stock</p>
      <div class="card-btns">
        <button class="buy" data-buy="${p.id}">Buy now <i class="ri-arrow-right-long-line"></i></button>
        <button class="add" data-add="${p.id}"><i class="ri-shopping-cart-2-line"></i> Add to cart</button>
      </div>
    </article>`;
  }).join('');

  $('#resultCount').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
  $('#emptyMsg').hidden = list.length > 0;
  $$('.chip').forEach(c => c.classList.toggle('active', c.dataset.filter === filter));
}

function showSkeleton() {
  $('#productGrid').innerHTML = Array(6).fill('<div class="card skel" aria-hidden="true"><i></i><i></i><i></i></div>').join('');
}

function bump(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

function setFilter(f) {
  filter = f;
  renderProducts();
}

function toggleWish(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (wish.includes(id)) { wish = wish.filter(x => x !== id); toast('Removed from wishlist'); }
  else { wish.push(id); toast(`${p.name} saved to wishlist`); }
  store.set('at-wish', wish);
  updateBadges();
  renderProducts();
}

function addToCart(id, open = false) {
  cart[id] = (cart[id] || 0) + 1;
  store.set('at-cart', cart);
  renderCart();
  if (open) openCart(); else toast(`${PRODUCTS.find(p => p.id === id).name} added to cart`);
}

function changeQty(id, d) {
  cart[id] = (cart[id] || 0) + d;
  if (cart[id] <= 0) delete cart[id];
  store.set('at-cart', cart);
  renderCart();
}

function renderCart() {
  const ids = Object.keys(cart).map(Number);
  $('#cartItems').innerHTML = ids.length ? ids.map(id => {
    const p = PRODUCTS.find(x => x.id === id);
    return `
    <div class="line">
      <img src="${p.img}" alt="${p.name}">
      <div>
        <h4>${p.name}</h4>
        <p>${money(p.price * cart[id])}</p>
        <div class="qty">
          <button data-qty="${id}" data-d="-1" aria-label="Decrease quantity">−</button>
          <span>${cart[id]}</span>
          <button data-qty="${id}" data-d="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button class="rm" data-rm="${id}" aria-label="Remove ${p.name}"><i class="ri-delete-bin-line"></i></button>
    </div>`;
  }).join('') : '<p class="cart-empty">Your cart is empty.<br>Add a product to get started.</p>';

  const total = ids.reduce((s, id) => s + PRODUCTS.find(x => x.id === id).price * cart[id], 0);
  $('#cartTotal').textContent = money(total);
  updateBadges();
}

function updateBadges() {
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  const c = $('#cartCount'), w = $('#wishCount');
  c.textContent = n; c.classList.toggle('on', n > 0);
  w.textContent = wish.length; w.classList.toggle('on', wish.length > 0);
}

function openCart() {
  $('#drawer').classList.add('open');
  $('#drawer').setAttribute('aria-hidden', 'false');
  $('#overlay').classList.add('on');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  $('#drawer').classList.remove('open');
  $('#drawer').setAttribute('aria-hidden', 'true');
  $('#overlay').classList.remove('on');
  document.body.style.overflow = '';
}

document.addEventListener('click', e => {
  const t = e.target;
  const f = t.closest('[data-filter]');
  if (f) { query = ''; $('#searchInput').value = ''; setFilter(f.dataset.filter); closeMenus(); }

  const add = t.closest('[data-add]');
  if (add) {
    addToCart(+add.dataset.add);
    bump($('#cartBtn'));
    add.classList.add('done');
    add.innerHTML = '<i class="ri-check-line"></i> Added';
    setTimeout(() => { add.classList.remove('done'); add.innerHTML = '<i class="ri-shopping-cart-2-line"></i> Add to cart'; }, 1300);
  }
  const buy = t.closest('[data-buy]');   if (buy) addToCart(+buy.dataset.buy, true);
  const wsh = t.closest('[data-wish]');  if (wsh) toggleWish(+wsh.dataset.wish);
  const qty = t.closest('[data-qty]');   if (qty) changeQty(+qty.dataset.qty, +qty.dataset.d);
  const rm = t.closest('[data-rm]');     if (rm) { delete cart[+rm.dataset.rm]; store.set('at-cart', cart); renderCart(); }
});

$('#cartBtn').onclick = openCart;
$('#closeCart').onclick = closeCart;
$('#overlay').onclick = closeCart;
$('#checkoutBtn').onclick = openCheckout;
$('#wishBtn').onclick = () => {
  if (!wish.length) return toast('Tap the heart on a product to save it');
  toast(`You have ${wish.length} saved item${wish.length > 1 ? 's' : ''}: ` +
    wish.map(id => PRODUCTS.find(p => p.id === id).name).join(', '));
};

const navLinks = $('#navLinks'), menuBtn = $('#menuBtn'), searchForm = $('#searchForm');
function closeMenus() {
  navLinks.classList.remove('open'); searchForm.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.firstElementChild.className = 'ri-menu-line';
}
menuBtn.onclick = () => {
  const open = !navLinks.classList.contains('open');
  closeMenus();
  if (open) {
    navLinks.classList.add('open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.firstElementChild.className = 'ri-close-line';
  }
};
$('#searchToggle').onclick = () => {
  const open = !searchForm.classList.contains('open');
  closeMenus();
  if (open) { searchForm.classList.add('open'); $('#searchInput').focus(); }
};
$$('.nav-links a').forEach(a => a.addEventListener('click', closeMenus));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeMenus(); } });
window.addEventListener('resize', () => { if (innerWidth > 900) closeMenus(); });

$('#searchInput').addEventListener('input', e => { query = e.target.value; renderProducts(); });
searchForm.addEventListener('submit', e => {
  e.preventDefault();
  filter = 'all'; query = $('#searchInput').value; renderProducts();
  $('#products').scrollIntoView({ behavior: 'smooth' });
  closeMenus();
});

const header = $('.header'), toTop = $('#toTop');
const sections = $$('main section[id]');
function onScroll() {
  header.classList.toggle('scrolled', scrollY > 10);
  toTop.classList.toggle('on', scrollY > 600);
  let cur = '';
  sections.forEach(s => { if (scrollY >= s.offsetTop - 140) cur = s.id; });
  $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
}
addEventListener('scroll', onScroll, { passive: true });
toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

let end = store.get('at-sale-end', 0);
if (end < Date.now()) { end = Date.now() + 3 * 864e5; store.set('at-sale-end', end); }
function tick() {
  let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  const p = n => String(n).padStart(2, '0');
  $('#tD').textContent = p(d); $('#tH').textContent = p(h); $('#tM').textContent = p(m); $('#tS').textContent = p(s);
}
tick(); setInterval(tick, 1000);

const form = $('#contactForm');
const rules = {
  name: v => v.trim().length >= 2 || 'Enter your name.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email like name@example.com.',
  phone: v => /^(\+?92|0)?3\d{9}$/.test(v.replace(/[\s-]/g, '')) || 'Enter a valid Pakistani mobile number, e.g. 0300 1234567.',
  category: v => !!v || 'Pick a category.'
};
function check(id) {
  const el = $('#' + id), res = rules[id](el.value), msg = el.parentElement.querySelector('.err');
  el.classList.toggle('bad', res !== true);
  msg.textContent = res === true ? '' : res;
  return res === true;
}
Object.keys(rules).forEach(id => $('#' + id).addEventListener('blur', () => check(id)));
form.addEventListener('submit', e => {
  e.preventDefault();
  const ok = Object.keys(rules).map(check).every(Boolean);
  if (!ok) return;
  form.reset(); $('#formOk').hidden = false;
  toast('Message sent');
  setTimeout(() => $('#formOk').hidden = true, 5000);
});

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .12 });
  $$('.reveal, .offer, .contact-box, .marquee').forEach(el => { el.classList.add('reveal'); io.observe(el); });
} else {
  $$('.reveal').forEach(el => el.classList.add('in'));
}

$('#year').textContent = new Date().getFullYear();
showSkeleton();
setTimeout(renderProducts, 350);
renderCart();
onScroll();

const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" rx="28" fill="#EAF2FF"/><text x="120" y="124" font-size="15" text-anchor="middle" fill="#64748b" font-family="sans-serif">Image coming soon</text></svg>');
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName === 'IMG' && !img.dataset.fallback) { img.dataset.fallback = '1'; img.src = PLACEHOLDER; }
}, true);

$('#sortSel').addEventListener('change', e => { sort = e.target.value; renderProducts(); });

const co = $('#checkout');
function openCheckout() {
  if (!Object.keys(cart).length) return toast('Your cart is empty. Add a product first.');
  closeCart();
  $('#coSum').innerHTML = Object.keys(cart).map(id => {
    const p = PRODUCTS.find(x => x.id === +id);
    return `<div><span>${p.name} × ${cart[id]}</span><b>${money(p.price * cart[id])}</b></div>`;
  }).join('') + `<div class="co-total"><span>Total (free shipping)</span><b>${$('#cartTotal').textContent}</b></div>`;
  $('#coForm').hidden = false;
  $('#coDone').hidden = true;
  co.classList.add('open');
  $('#overlay').classList.add('on');
  document.body.style.overflow = 'hidden';
  $('#coName').focus();
}
function closeCheckout() {
  co.classList.remove('open');
  $('#overlay').classList.remove('on');
  document.body.style.overflow = '';
}
$('#coClose').onclick = closeCheckout;
$('#coOk').onclick = closeCheckout;
co.addEventListener('click', e => { if (e.target === co) closeCheckout(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCheckout(); });

const coRules = {
  coName: v => v.trim().length >= 2 || 'Enter your full name.',
  coPhone: v => /^(\+?92|0)?3\d{9}$/.test(v.replace(/[\s-]/g, '')) || 'Enter a valid mobile number, e.g. 0300 1234567.',
  coAddr: v => v.trim().length >= 8 || 'Enter your full delivery address.',
  coCity: v => v.trim().length >= 2 || 'Enter your city.'
};
function coCheck(id) {
  const el = $('#' + id), res = coRules[id](el.value);
  el.classList.toggle('bad', res !== true);
  el.parentElement.querySelector('.err').textContent = res === true ? '' : res;
  return res === true;
}
Object.keys(coRules).forEach(id => $('#' + id).addEventListener('blur', () => coCheck(id)));

$('#coForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!Object.keys(coRules).map(coCheck).every(Boolean)) return toast('Please fix the highlighted fields.');
  const btn = $('#coSubmit');
  btn.classList.add('loading');
  btn.textContent = 'Placing order';
  setTimeout(() => {
    const no = 'AT-' + Date.now().toString().slice(-6);
    const total = $('#cartTotal').textContent;
    const pay = $('input[name="pay"]:checked').value;
    store.set('at-orders', [...store.get('at-orders', []), { no, items: cart, total, pay, phone: $('#coPhone').value, at: Date.now() }]);
    cart = {}; store.set('at-cart', cart); renderCart();
    $('#coMsg').textContent = `Order ${no} for ${total}. We will call ${$('#coPhone').value} to confirm delivery. Payment: ${pay}.`;
    $('#coForm').hidden = true; $('#coDone').hidden = false;
    $('#coForm').reset(); $('#coCity').value = 'Karachi';
    btn.classList.remove('loading'); btn.textContent = 'Place order';
  }, 900);
});

const ld = document.createElement('script');
ld.type = 'application/ld+json';
ld.textContent = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Store', name: 'Anas Tech', telephone: '+92 300 1234567', email: 'support@anastech.com',
      address: { '@type': 'PostalAddress', addressLocality: 'Karachi', addressCountry: 'PK' } },
    ...PRODUCTS.map(p => ({ '@type': 'Product', name: p.name, image: p.img,
      offers: { '@type': 'Offer', priceCurrency: 'PKR', price: p.price, availability: 'https://schema.org/InStock' } }))
  ]
});
document.head.appendChild(ld);