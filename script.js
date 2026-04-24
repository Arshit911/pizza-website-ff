/* ============================================================
   INFERNO PIZZA — Shared JavaScript (With Puzzle Discount)
   ============================================================ */

// ---------- Cart Storage ----------
function getCart() {
  try { return JSON.parse(localStorage.getItem('infernoCart')) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem('infernoCart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(item) {
  const cart = getCart();
  const idx = cart.findIndex(c => c.id === item.id && !c.custom && !item.custom);
  if (idx > -1 && !item.custom) {
    cart[idx].qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  saveCart(cart);
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
}

function changeQty(index, delta) {
  const cart = getCart();
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem('infernoCart');
  updateCartBadge();
}

// ---------- Cart Badge ----------
function updateCartBadge() {
  const cart = getCart();
  const count = cart.reduce((a, c) => a + c.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

// ---------- Cart Totals (Now with Puzzle Logic) ----------
function getSubtotal() {
  // 1. Calculate the standard total
  let subtotal = getCart().reduce((a, c) => a + c.price * c.qty, 0);
  
  // 2. Check if the user has a winning coupon from the game
  const activeCoupon = localStorage.getItem('pizzaCoupon');
  const isDiscountApplied = localStorage.getItem('discountActive');

  // If they won the game AND clicked 'Apply' in the cart
  if (activeCoupon && isDiscountApplied === 'true') {
      const discountAmount = subtotal * 0.10;
      subtotal = subtotal - discountAmount;
      console.log("🔥 Discount Applied: -₹" + discountAmount.toFixed(2));
  }
  
  return subtotal;
}

// ---------- Toast ----------
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// ---------- Custom Cursor ----------
function initCursor() {
  const cursor = document.getElementById('cursor');
  const trail  = document.getElementById('cursorTrail');
  if (!cursor || !trail) return;
  let mx = 0, my = 0, tx = 0, ty = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx - 9}px,${my - 9}px)`;
  });
  setInterval(() => {
    tx += (mx - tx) * .14;
    ty += (my - ty) * .14;
    trail.style.transform = `translate(${tx - 4}px,${ty - 4}px)`;
  }, 16);
}

// ---------- Scroll reveal ----------
function initReveal() {
  const els = document.querySelectorAll('.pizza-card,.stat-num,.pay-section,.cart-item-row');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity .55s ease, transform .55s ease';
    obs.observe(el);
  });
}

// ---------- Pizza data ----------
const PIZZAS = [
  { id:1, name:'MARGHERITA',      desc:'San Marzano, buffalo mozzarella, fresh basil, EVOO',        price:149.9, emoji:'🍕', badge:'CLASSIC',    cat:'classic'   },
  { id:2, name:'DIAVOLA',         desc:'Spicy nduja, Calabrian chili, smoked mozzarella, honey',      price:179.9, emoji:'🌶️', badge:'🔥 HOT',      cat:'signature' },
  { id:3, name:'TARTUFO NERO',    desc:'Black truffle cream, taleggio, shiitake, microgreens',        price:229.9, emoji:'🍄', badge:'PREMIUM',     cat:'signature' },
  { id:4, name:'QUATTRO FORMAGGI',desc:'Mozzarella, gorgonzola, parmigiano, fontina, black pepper',  price:189.9, emoji:'🧀', badge:'CLASSIC',    cat:'classic'   },
  { id:5, name:'VERDE GARDEN',    desc:'Pesto base, burrata, cherry tomato, zucchini, pine nuts',     price:169.9, emoji:'🥦', badge:'VEGGIE',      cat:'veggie'    },
  { id:6, name:'PROSCIUTTO',      desc:'18-month ham, rucola, shaved parmigiano, lemon zest',        price:219.9, emoji:'🥩', badge:'SIGNATURE',   cat:'signature' },
  { id:7, name:'FUOCO PICCANTE',  desc:'Double pepperoni, jalapeño, smoked bacon, hot honey',        price:199.9, emoji:'🔥', badge:'BESTSELLER',  cat:'signature' },
  { id:8, name:'ROASTED VERDURE', desc:'Capsicum, artichoke, sun-dried tomato, ricotta, balsamic',   price:159.9, emoji:'🫑', badge:'VEGGIE',      cat:'veggie'    },
  { id:9, name:'MARINARA ANTICA', desc:'San Marzano, wild garlic, oregano — no cheese, fully vegan', price:129.9, emoji:'🍅', badge:'VEGAN',       cat:'veggie'    },
];

const TOPPINGS = [
  { name:'Pepperoni',        emoji:'🍕', price:70.00 },
  { name:'Sausage',          emoji:'🥩', price:50.00 },
  { name:'Mushrooms',        emoji:'🍄', price:40.00 },
  { name:'Bell Peppers',     emoji:'🫑', price:40.00 },
  { name:'Bacon',            emoji:'🥓', price:40.00 },
  { name:'Jalapeños',        emoji:'🌶️', price:30.00 },
  { name:'Black Olives',     emoji:'🫒', price:30.00 },
  { name:'Fresh Basil',      emoji:'🌿', price:30.00 },
  { name:'Caramelised Onion',emoji:'🧅', price:30.00 },
  { name:'Pineapple',        emoji:'🍍', price:50.00 },
  { name:'Shrimp',           emoji:'🦐', price:120.00 },
  { name:'Broccoli',         emoji:'🥦', price:80.00 },
];


const SIZES   = [{ label:'Personal 10"', add:0 },{ label:'Medium 12"', add:3 },{ label:'Large 14"', add:5 },{ label:'XL 16"', add:8 }];
const CRUSTS  = ['Classic Thin','Neapolitan','Deep Dish','Stuffed Edge','Gluten Free'];
const SAUCES  = ['San Marzano 🍅','White Garlic 🧄','BBQ Smoke 🔥','Pesto 🌿','No Sauce'];
const CHEESES = ['Mozzarella 🧀','Burrata ✨','Vegan Cashew','4-Cheese Blend','Extra Heavy'];