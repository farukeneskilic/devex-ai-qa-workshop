const PRODUCTS = [
  { id: 'kanelbulle', name: 'Kanelbulle', description: 'Classic cinnamon bun', price: 35 },
  { id: 'kaffe', name: 'Bryggkaffe', description: 'Freshly brewed coffee', price: 30 },
  { id: 'prinsesstarta', name: 'Prinsesstårta', description: 'A slice of princess cake', price: 59 },
  { id: 'kladdkaka', name: 'Kladdkaka', description: 'Sticky chocolate cake', price: 45 },
];

const USERS = {
  standard_user: { password: 'fika123', locked: false },
  locked_user: { password: 'fika123', locked: true },
};

const DISCOUNT_CODES = { FIKA10: 0.1 };

const state = { user: null, cart: {}, discountRate: 0 };

const $ = (id) => document.getElementById(id);
const kr = (n) => `${n} kr`;
const VIEWS = ['login-view', 'products-view', 'cart-view', 'checkout-view', 'confirmation-view'];

function show(view) {
  VIEWS.forEach((v) => ($(v).hidden = v !== view));
  $('nav').hidden = !state.user || view === 'login-view';
  if (view === 'products-view') renderProducts();
  if (view === 'cart-view') renderCart();
}

function updateBadge() {
  $('cart-badge').textContent = Object.values(state.cart).reduce((a, b) => a + b, 0);
}

function lineTotal(product, qty) {
  const billable = qty > 9 ? 9 : qty;
  return product.price * billable;
}

function totals() {
  const subtotal = PRODUCTS.reduce((sum, p) => sum + (state.cart[p.id] ? lineTotal(p, state.cart[p.id]) : 0), 0);
  const discount = Math.round(subtotal * state.discountRate);
  return { subtotal, discount, total: subtotal - discount };
}

/* ---------- Login ---------- */
$('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const username = $('username').value.trim();
  const password = $('password').value;
  const user = USERS[username];
  if (!username || !password) {
    $('login-error').textContent = 'Username and password are required.';
    return;
  }
  if (!user || user.password !== password.toLowerCase()) {
    $('login-error').textContent = 'Username and password do not match.';
    return;
  }
  if (user.locked) {
    $('login-error').textContent = 'Sorry, this user has been locked out.';
    return;
  }
  $('login-error').textContent = '';
  state.user = username;
  show('products-view');
});

$('logout').addEventListener('click', () => {
  state.user = null;
  state.cart = {};
  state.discountRate = 0;
  updateBadge();
  $('login-form').reset();
  show('login-view');
});

/* ---------- Products ---------- */
function renderProducts() {
  $('product-list').innerHTML = PRODUCTS.map(
    (p) => `<li class="card" data-testid="product-${p.id}">
      <h3>${p.name}</h3><p>${p.description}</p>
      <p class="price">${kr(p.price)}</p>
      <button type="button" data-add="${p.id}">Add to cart</button>
    </li>`
  ).join('');
}

$('product-list').addEventListener('click', (e) => {
  const id = e.target.dataset.add;
  if (!id) return;
  state.cart[id] = (state.cart[id] || 0) + 1;
  updateBadge();
  e.target.textContent = 'Added ✓';
  setTimeout(() => (e.target.textContent = 'Add to cart'), 800);
});

/* ---------- Cart ---------- */
function renderCart() {
  const items = PRODUCTS.filter((p) => state.cart[p.id]);
  $('cart-empty').hidden = items.length > 0;
  $('cart-table').hidden = items.length === 0;
  $('cart-summary').hidden = items.length === 0;
  $('cart-rows').innerHTML = items
    .map((p) => {
      const qty = state.cart[p.id];
      return `<tr data-testid="cart-row-${p.id}">
        <td>${p.name}</td><td>${kr(p.price)}</td>
        <td class="qty">
          <button type="button" data-dec="${p.id}" aria-label="Decrease ${p.name}">−</button>
          <span data-testid="qty-${p.id}">${qty}</span>
          <button type="button" data-inc="${p.id}" aria-label="Increase ${p.name}">+</button>
        </td>
        <td>${kr(lineTotal(p, qty))}</td>
        <td><button type="button" data-remove="${p.id}">Remove</button></td>
      </tr>`;
    })
    .join('');
  const t = totals();
  $('subtotal').textContent = kr(t.subtotal);
  $('discount').textContent = kr(t.discount);
  $('total').textContent = kr(t.total);
}

$('cart-rows').addEventListener('click', (e) => {
  const { inc, dec, remove } = e.target.dataset;
  if (inc) {
    state.cart[inc] += 1;
    updateBadge();
  } else if (dec) {
    state.cart[dec] -= 1;
    if (state.cart[dec] <= 0) delete state.cart[dec];
    updateBadge();
  } else if (remove) {
    delete state.cart[remove];
  } else {
    return;
  }
  renderCart();
});

$('apply-discount').addEventListener('click', () => {
  const code = $('discount-code').value.trim().toUpperCase();
  const rate = DISCOUNT_CODES[code];
  if (!rate) {
    $('discount-message').textContent = 'Invalid discount code.';
    return;
  }
  state.discountRate += rate;
  $('discount-message').textContent = `Code ${code} applied.`;
  renderCart();
});

$('to-checkout').addEventListener('click', () => show('checkout-view'));
$('nav-products').addEventListener('click', () => show('products-view'));
$('nav-cart').addEventListener('click', () => show('cart-view'));

/* ---------- Checkout ---------- */
$('checkout-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('full-name').value.trim();
  const email = $('email').value.trim();
  const postal = $('postal-code').value.replace(/\s/g, '');
  if (!name || !email || !postal) {
    $('checkout-error').textContent = 'All fields are required.';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $('checkout-error').textContent = 'Please enter a valid email address.';
    return;
  }
  if (!/^\d{4,5}$/.test(postal)) {
    $('checkout-error').textContent = 'Postal code must be 5 digits.';
    return;
  }
  $('checkout-error').textContent = '';
  const { subtotal } = totals();
  $('order-number').textContent = `FS-${Date.now().toString().slice(-6)}`;
  $('order-total').textContent = kr(subtotal);
  state.cart = {};
  state.discountRate = 0;
  $('discount-code').value = '';
  $('discount-message').textContent = '';
  updateBadge();
  $('checkout-form').reset();
  show('confirmation-view');
});

$('continue-shopping').addEventListener('click', () => show('products-view'));

show('login-view');
