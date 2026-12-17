/**
 * DailyFit Mobile Commerce
 * - Local "database" backed by localStorage (DB_KEY)
 * - Auth: email -> password flow + demo account + local registration
 * - Catalog, search/filter, product details, cart, wishlist, checkout, orders
 */

(() => {
  'use strict';

  // -------------------- CONSTANTS --------------------
  const DB_KEY = 'dailyfit_db_v1';
  const SESSION_KEY = 'dailyfit_session_v1';
  const REVIEWS_KEY = 'dailyfit_reviews_v1';
  const DELIVERY_FEE = 5;
  const FREE_DELIVERY_MIN = 100;

  const DEMO_USER = {
    id: 'user-demo',
    name: 'Alex Demo',
    email: 'demo@dailyfit.com',
    password: 'demo123',
    isDemo: true,
    createdAt: '2026-01-01T00:00:00.000Z'
  };

  const PRODUCTS = [
    {
      id: 'p1',
      name: 'Casual Black Polo',
      category: 'Tops',
      price: 100,
      image: 'images/product1.jpg',
      badge: 'Popular',
      rating: 4.6,
      reviews: 128,
      description: 'A clean, everyday polo with a comfortable fit and a sharp collar. Easy to dress up or down for campus, errands, or casual meetups.',
      reviewList: [
        { name: 'Mia R.', stars: 5, text: 'Fits perfectly and looks clean with jeans. The fabric feels soft and premium.' },
        { name: 'Kevin L.', stars: 4, text: 'Great everyday polo. Comfortable for long days and still looks neat.' }
      ]
    },
    {
      id: 'p2',
      name: 'Waterproof Hoodie',
      category: 'Outerwear',
      price: 50,
      image: 'images/product2.jpg',
      badge: 'Value',
      rating: 4.5,
      reviews: 96,
      description: 'Lightweight hoodie with water-resistant fabric for unpredictable weather. Soft inside, durable outside, and built for daily use.',
      reviewList: [
        { name: 'Janelle P.', stars: 5, text: 'Saved me on a rainy commute. Light but still keeps me comfortable.' },
        { name: 'Arman D.', stars: 4, text: 'Nice quality for the price. The material feels sturdy and easy to wear.' }
      ]
    },
    {
      id: 'p3',
      name: 'Blue Sweatshirt',
      category: 'Tops',
      price: 20,
      image: 'images/product3.jpg',
      badge: 'Budget pick',
      rating: 4.4,
      reviews: 74,
      description: 'A relaxed blue sweatshirt that pairs with anything. Cozy, breathable, and perfect for easy everyday wear.',
      reviewList: [
        { name: 'Sofia T.', stars: 5, text: 'Super cozy and the color is exactly like the photo. I wear it a lot.' },
        { name: 'Ben C.', stars: 4, text: 'Comfortable and affordable. Great for casual days.' }
      ]
    },
    {
      id: 'p4',
      name: 'Hooded Urban Jacket',
      category: 'Outerwear',
      price: 125,
      image: 'images/product4.jpg',
      badge: 'New',
      rating: 4.8,
      reviews: 52,
      description: 'Urban-inspired hooded jacket with a structured silhouette. Keeps you warm while giving your outfit a modern edge.',
      reviewList: [
        { name: 'Liam G.', stars: 5, text: 'The fit is sharp and it instantly upgrades my outfit. Really solid jacket.' },
        { name: 'Nina S.', stars: 5, text: 'Love the hood and structure. Warm without feeling bulky.' }
      ]
    },
    {
      id: 'p5',
      name: 'Cold Weather Jacket',
      category: 'Outerwear',
      price: 147,
      image: 'images/product5.jpg',
      badge: 'Premium',
      rating: 4.9,
      reviews: 41,
      description: 'Built for chilly days with a warm, protective layer and a comfortable fit. A reliable outer layer when the temperature drops.',
      reviewList: [
        { name: 'Paolo M.', stars: 5, text: 'Very warm and comfortable. Feels premium and worth it for cold days.' },
        { name: 'Hannah E.', stars: 5, text: 'Great insulation and the fit is flattering. My go-to jacket now.' }
      ]
    },
    {
      id: 'p6',
      name: 'Sporty Jacket',
      category: 'Sport',
      price: 80,
      image: 'images/product6.jpg',
      badge: 'Active',
      rating: 4.7,
      reviews: 63,
      description: 'A sporty, flexible jacket made for movement. Great for warm-ups, travel, or adding an athletic touch to your look.',
      reviewList: [
        { name: 'Rico A.', stars: 5, text: 'Light and easy to move in. Perfect for walks and quick workouts.' },
        { name: 'Dana V.', stars: 4, text: 'Comfortable fit and sporty look. Pairs well with sneakers.' }
      ]
    },
    {
      id: 'p7',
      name: 'Olive Utility Jacket',
      category: 'Outerwear',
      price: 95,
      image: 'images/product7.jpg',
      badge: 'Trending',
      rating: 4.6,
      reviews: 38,
      description: 'Utility-inspired jacket with a versatile olive tone. Practical, stylish, and easy to layer over tees or hoodies.',
      reviewList: [
        { name: 'Carla J.', stars: 5, text: 'The olive color is beautiful and easy to style. Lots of compliments.' },
        { name: 'Mark O.', stars: 4, text: 'Useful pockets and nice fit. Feels durable for everyday use.' }
      ]
    },
    {
      id: 'p8',
      name: 'Bright Horizon Polo',
      category: 'Tops',
      price: 70,
      image: 'images/product8.jpg',
      badge: 'Fresh',
      rating: 4.5,
      reviews: 59,
      description: 'A fresh polo with a standout color for sunny days. Lightweight, comfortable, and made to keep your look bright.',
      reviewList: [
        { name: 'Ella W.', stars: 5, text: 'Bright and cheerful color! The fabric is breathable and comfy.' },
        { name: 'Josh N.', stars: 4, text: 'Great summer polo. Looks fresh and feels light on the skin.' }
      ]
    }
  ];

  // -------------------- STATE --------------------
  let db = loadDB();
  let currentUser = null;
  let activeCategory = 'all';
  let searchQuery = '';
  let searchCategory = 'all';
  let selectedProduct = null;
  let selectedQty = 1;
  let pendingConfirmAction = null;
  let toastTimer = null;
  let activeOrderTab = 'to-ship';
  let selectedReviewRating = 0;
  let reviewModalRating = 0;
  let reviewModalOrderId = null;

  // -------------------- DOM HELPERS --------------------
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const dom = {
    // auth
    authScreen: $('auth-screen'),
    stepEmail: $('auth-step-email'),
    stepPassword: $('auth-step-password'),
    stepRegister: $('auth-step-register'),
    loginEmail: $('login-email'),
    loginPassword: $('login-password'),
    emailDisplay: $('email-display'),
    emailError: $('email-error'),
    passwordError: $('password-error'),
    registerError: $('register-error'),
    regName: $('reg-name'),
    regEmail: $('reg-email'),
    regPassword: $('reg-password'),
    btnContinue: $('btn-continue'),
    btnDemo: $('btn-demo'),
    btnShowRegister: $('btn-show-register'),
    btnBackEmail: $('btn-back-email'),
    btnBackLogin: $('btn-back-login'),
    btnSignIn: $('btn-signin'),
    btnRegister: $('btn-register'),
    toggleLoginPassword: $('toggle-login-password'),

    // app / nav
    app: $('app'),
    views: $$('.view'),
    navItems: $$('.nav-item[data-view]'),

    // home
    greetingName: $('greeting-name'),
    avatarInitial: $('avatar-initial'),
    btnOpenProfile: $('btn-open-profile'),
    btnOpenCart: $('btn-open-cart'),
    goSearch: $('go-search'),
    btnOpenNotifs: $('btn-open-notifs'),
    notifBadge: $('notif-badge'),
    notifSheet: $('notif-sheet'),
    notifBackdrop: $('notif-backdrop'),
    notifClose: $('notif-close'),
    notifList: $('notif-list'),
    notifHandle: $('notif-handle'),
    btnShopNow: $('btn-shop-now'),
    categoryList: $('category-list'),
    productGrid: $('product-grid'),
    productCount: $('product-count'),

    // search
    searchBack: $('search-back'),
    searchInput: $('search-input'),
    searchClear: $('search-clear'),
    searchFilters: $('search-filters'),
    searchGrid: $('search-grid'),
    searchCount: $('search-count'),
    searchEmpty: $('search-empty'),

    // cart
    cartItems: $('cart-items'),
    cartEmpty: $('cart-empty'),
    cartSummary: $('cart-summary'),
    cartSubtotal: $('cart-subtotal'),
    cartDelivery: $('cart-delivery'),
    cartTotal: $('cart-total'),
    btnCheckout: $('btn-checkout'),
    btnClearCart: $('btn-clear-cart'),
    btnStartShopping: $('btn-start-shopping'),
    navCartBadge: $('nav-cart-badge'),

    // orders
    ordersList: $('orders-list'),
    ordersEmpty: $('orders-empty'),
    ordersEmptyTitle: $('orders-empty-title'),
    ordersEmptyMsg: $('orders-empty-msg'),
    orderTabs: $('order-tabs'),
    btnOrdersShop: $('btn-orders-shop'),

    // profile
    profileInitial: $('profile-initial'),
    profileName: $('profile-name'),
    profileEmail: $('profile-email'),
    profileBadge: $('profile-badge'),
    statOrders: $('stat-orders'),
    statCart: $('stat-cart'),
    statWishlist: $('stat-wishlist'),
    menuOrders: $('menu-orders'),
    menuWishlist: $('menu-wishlist'),
    menuAddress: $('menu-address'),
    btnLogout: $('btn-logout'),

    // delivery details
    deliveryName: $('delivery-name'),
    deliveryPhone: $('delivery-phone'),
    deliveryAddress: $('delivery-address'),
    deliveryError: $('delivery-error'),
    btnSaveDelivery: $('btn-save-delivery'),

    // product sheet
    productSheet: $('product-sheet'),
    sheetBackdrop: $('sheet-backdrop'),
    sheetClose: $('sheet-close'),
    sheetImg: $('sheet-img'),
    sheetWish: $('sheet-wish'),
    sheetCategory: $('sheet-category'),
    sheetTitle: $('sheet-title'),
    sheetPrice: $('sheet-price'),
    sheetRatingText: $('sheet-rating-text'),
    sheetDesc: $('sheet-desc'),
    sheetQty: $('sheet-qty'),
    sheetQtyDec: $('sheet-qty-dec'),
    sheetQtyInc: $('sheet-qty-inc'),
    sheetBuyNow: $('sheet-buy-now'),
    sheetAddCart: $('sheet-add-cart'),

    // checkout
    checkoutSheet: $('checkout-sheet'),
    checkoutBackdrop: $('checkout-backdrop'),
    checkoutClose: $('checkout-close'),
    chkName: $('chk-name'),
    chkPhone: $('chk-phone'),
    chkAddress: $('chk-address'),
    checkoutItems: $('checkout-items'),
    checkoutSubtotal: $('checkout-subtotal'),
    checkoutDelivery: $('checkout-delivery'),
    checkoutTotal: $('checkout-total'),
    checkoutError: $('checkout-error'),
    btnPlaceOrder: $('btn-place-order'),

    // success
    successOverlay: $('success-overlay'),
    successOrderId: $('success-order-id'),
    successTotal: $('success-total'),
    successPayment: $('success-payment'),
    btnSuccessOrders: $('btn-success-orders'),
    btnSuccessHome: $('btn-success-home'),

    // wishlist
    wishlistSheet: null,
    wishlistBackdrop: null,
    wishlistClose: null,
    wishlistItems: $('wishlist-items'),
    wishlistEmpty: $('wishlist-empty'),

    // confirm / toast
    confirmModal: $('confirm-modal'),
    confirmTitle: $('confirm-title'),
    confirmMsg: $('confirm-msg'),
    confirmCancel: $('confirm-cancel'),
    confirmOk: $('confirm-ok'),

    // review modal
    reviewModal: $('review-modal'),
    reviewModalBackdrop: $('review-modal-backdrop'),
    reviewModalClose: $('review-modal-close'),
    reviewModalTitle: $('review-modal-title'),
    reviewModalMeta: $('review-modal-meta'),
    reviewModalStars: $('review-modal-stars'),
    reviewModalText: $('review-modal-text'),
    reviewModalError: $('review-modal-error'),
    reviewModalCancel: $('review-modal-cancel'),
    reviewModalSubmit: $('review-modal-submit'),

    toast: $('toast')
  };

  // -------------------- LOCAL DB --------------------
  function defaultDB() {
    return {
      users: [clone(DEMO_USER)],
      carts: {},
      orders: {},
      wishlists: {},
      profiles: {
        [DEMO_USER.id]: { name: DEMO_USER.name, phone: '0917 555 0100', address: '123 Demo Street, Manila' }
      }
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const fresh = defaultDB();
        localStorage.setItem(DB_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return migrateDB(parsed);
    } catch (e) {
      const fresh = defaultDB();
      localStorage.setItem(DB_KEY, JSON.stringify(fresh));
      return fresh;
    }
  }

  function migrateDB(data) {
    const base = defaultDB();
    const db = {
      users: Array.isArray(data.users) ? data.users : base.users,
      carts: data.carts && typeof data.carts === 'object' ? data.carts : {},
      orders: data.orders && typeof data.orders === 'object' ? data.orders : {},
      wishlists: data.wishlists && typeof data.wishlists === 'object' ? data.wishlists : {},
      profiles: data.profiles && typeof data.profiles === 'object' ? data.profiles : {}
    };
    // Ensure demo user exists
    if (!db.users.some(u => u.email.toLowerCase() === DEMO_USER.email)) {
      db.users.unshift(clone(DEMO_USER));
    }
    if (!db.profiles[DEMO_USER.id]) {
      db.profiles[DEMO_USER.id] = { name: DEMO_USER.name, phone: '0917 555 0100', address: '123 Demo Street, Manila' };
    }
    return db;
  }

  function saveDB() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function getSessionUserId() {
    return localStorage.getItem(SESSION_KEY);
  }
  function setSessionUserId(id) {
    localStorage.setItem(SESSION_KEY, id);
  }
  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return prefix + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function formatPrice(n) {
    return '$' + Number(n).toFixed(2);
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) {
      return iso;
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitial(name) {
    if (!name) return 'U';
    return name.trim().charAt(0).toUpperCase();
  }

  function getProduct(id) {
    return PRODUCTS.find(p => p.id === id);
  }

  // -------------------- USER DATA ACCESS --------------------
  function getUserCart(userId) {
    if (!db.carts[userId]) db.carts[userId] = [];
    return db.carts[userId];
  }
  function getUserOrders(userId) {
    if (!db.orders[userId]) db.orders[userId] = [];
    return db.orders[userId];
  }
  function getUserWishlist(userId) {
    if (!db.wishlists[userId]) db.wishlists[userId] = [];
    return db.wishlists[userId];
  }
  function getUserProfile(userId) {
    if (!db.profiles[userId]) {
      const u = db.users.find(x => x.id === userId);
      db.profiles[userId] = { name: u ? u.name : '', phone: '', address: '' };
    }
    return db.profiles[userId];
  }

  function cartItemCount(userId) {
    return getUserCart(userId).reduce((sum, item) => sum + item.qty, 0);
  }

  function cartSubtotal(userId) {
    return getUserCart(userId).reduce((sum, item) => {
      const p = getProduct(item.productId);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);
  }

  function deliveryFor(subtotal) {
    if (subtotal <= 0) return 0;
    return subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  }
  // -------------------- AUTH --------------------
  function showAuthStep(step) {
    dom.stepEmail.classList.toggle('hidden', step !== 'email');
    dom.stepPassword.classList.toggle('hidden', step !== 'password');
    dom.stepRegister.classList.toggle('hidden', step !== 'register');
    clearAuthErrors();
  }

  function clearAuthErrors() {
    dom.emailError.textContent = '';
    dom.passwordError.textContent = '';
    dom.registerError.textContent = '';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function findUserByEmail(email) {
    const e = email.trim().toLowerCase();
    return db.users.find(u => u.email.toLowerCase() === e) || null;
  }

  function handleEmailContinue() {
    const email = dom.loginEmail.value.trim();
    dom.emailError.textContent = '';
    if (!email) {
      dom.emailError.textContent = 'Please enter your email address.';
      dom.loginEmail.focus();
      return;
    }
    if (!isValidEmail(email)) {
      dom.emailError.textContent = 'Please enter a valid email address.';
      dom.loginEmail.focus();
      return;
    }
    // Move to password step regardless of whether account exists yet;
    // we reveal existence only at sign-in to keep flow simple but clear.
    dom.emailDisplay.textContent = email;
    dom.loginPassword.value = '';
    dom.passwordError.textContent = '';
    showAuthStep('password');
    setTimeout(() => dom.loginPassword.focus(), 50);
  }

  function handleSignIn() {
    const email = dom.loginEmail.value.trim().toLowerCase();
    const password = dom.loginPassword.value;
    dom.passwordError.textContent = '';

    if (!password) {
      dom.passwordError.textContent = 'Please enter your password.';
      dom.loginPassword.focus();
      return;
    }

    const user = findUserByEmail(email);
    if (!user) {
      dom.passwordError.textContent = 'No account found for this email. You can create one or use the demo account.';
      return;
    }
    if (user.password !== password) {
      dom.passwordError.textContent = 'Incorrect password. Try again or use the demo account.';
      return;
    }

    loginAs(user.id);
  }

  function handleRegister() {
    const name = dom.regName.value.trim();
    const email = dom.regEmail.value.trim().toLowerCase();
    const password = dom.regPassword.value;
    dom.registerError.textContent = '';

    if (!name) { dom.registerError.textContent = 'Please enter your name.'; dom.regName.focus(); return; }
    if (!email || !isValidEmail(email)) { dom.registerError.textContent = 'Please enter a valid email address.'; dom.regEmail.focus(); return; }
    if (!password || password.length < 6) { dom.registerError.textContent = 'Password must be at least 6 characters.'; dom.regPassword.focus(); return; }
    if (findUserByEmail(email)) { dom.registerError.textContent = 'An account with this email already exists. Please sign in.'; return; }

    const user = {
      id: uid('user'),
      name,
      email,
      password,
      isDemo: false,
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    db.profiles[user.id] = { name, phone: '', address: '' };
    db.carts[user.id] = [];
    db.orders[user.id] = [];
    db.wishlists[user.id] = [];
    saveDB();

    showToast('Account created. Welcome to DailyFit!');
    loginAs(user.id);
  }

  function handleDemoLogin() {
    // Ensure demo user exists and reset demo cart/orders optionally? No, keep persistent.
    const demo = findUserByEmail(DEMO_USER.email);
    if (!demo) {
      db.users.unshift(clone(DEMO_USER));
      saveDB();
    }
    dom.loginEmail.value = DEMO_USER.email;
    dom.loginPassword.value = DEMO_USER.password;
    loginAs((demo || DEMO_USER).id);
    showToast('Signed in with demo account.');
  }

  function loginAs(userId) {
    const user = db.users.find(u => u.id === userId);
    if (!user) return;
    currentUser = user;
    setSessionUserId(user.id);
    // ensure data buckets exist
    getUserCart(user.id);
    getUserOrders(user.id);
    getUserWishlist(user.id);
    getUserProfile(user.id);
    saveDB();

    dom.authScreen.classList.add('hidden');
    dom.app.classList.remove('hidden');
    resetAppUI();
    renderAll();
    showView('home');
  }

  function logout() {
    confirmAction('Sign out', 'You will be signed out of this device.', () => {
      currentUser = null;
      clearSession();
      dom.app.classList.add('hidden');
      dom.authScreen.classList.remove('hidden');
      dom.loginPassword.value = '';
      dom.passwordError.textContent = '';
      showAuthStep('email');
      closeAllSheets();
      showToast('Signed out.');
    }, 'Sign out');
  }

  function restoreSession() {
    const sessionId = getSessionUserId();
    if (!sessionId) return false;
    const user = db.users.find(u => u.id === sessionId);
    if (!user) {
      clearSession();
      return false;
    }
    currentUser = user;
    dom.authScreen.classList.add('hidden');
    dom.app.classList.remove('hidden');
    resetAppUI();
    renderAll();
    showView('home');
    return true;
  }

  function resetAppUI() {
    activeCategory = 'all';
    searchQuery = '';
    searchCategory = 'all';
    dom.searchInput.value = '';
    dom.searchClear.classList.add('hidden');
    syncCategoryChips();
    syncFilterPills();
  }
  // -------------------- NAV / VIEWS --------------------
  function showView(viewName, opts = {}) {
    const views = ['home', 'search', 'cart', 'orders', 'profile', 'wishlist', 'delivery'];
    views.forEach(v => {
      const el = $('view-' + v);
      if (el) el.classList.toggle('hidden', v !== viewName);
    });
    dom.navItems.forEach(btn => btn.classList.toggle('active', btn.dataset.view === viewName));

    // Render on demand
    if (viewName === 'home') renderHome();
    if (viewName === 'search') renderSearch();
    if (viewName === 'cart') renderCart();
    if (viewName === 'orders') { activeOrderTab = 'to-ship'; renderOrders(); }
    if (viewName === 'profile') renderProfile();
    if (viewName === 'wishlist') renderWishlist();
    if (viewName === 'delivery') renderDeliveryDetails();

    if (opts.focusSearch) {
      setTimeout(() => dom.searchInput.focus(), 100);
    }

    // scroll to top of app content
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
    if (dom.app) dom.app.scrollTop = 0;
  }

  function goToSearch(prefillCategory) {
    if (prefillCategory) {
      searchCategory = prefillCategory;
      syncFilterPills();
    }
    showView('search', { focusSearch: true });
  }

  // -------------------- RENDERING --------------------
  function renderAll() {
    renderHeader();
    renderHome();
    renderCartBadge();
    renderNotifBadge();
    updateOrderTabCounts();
  }

  function getNotifications() {
    const items = [
      { id: 'promo', icon: 'ri-price-tag-3-line', title: 'New season picks', text: 'Fresh fits are live now. Check out popular styles on Home.', time: 'Today' },
      { id: 'delivery', icon: 'ri-truck-line', title: 'Free delivery', text: 'Orders over $100 get free delivery at checkout.', time: 'Tip' }
    ];
    if (currentUser) {
      const cart = getUserCart(currentUser.id);
      if (cart.length > 0) items.unshift({ id: 'cart', icon: 'ri-shopping-cart-2-line', title: 'Cart waiting for you', text: `You have ${cartItemCount(currentUser.id)} item(s) in your cart.`, time: 'Now' });
      const orders = getUserOrders(currentUser.id).slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
      if (orders[0]) items.unshift({ id: 'order-' + orders[0].id, icon: 'ri-checkbox-circle-line', title: 'Order placed', text: `${orders[0].id} was placed successfully (${formatPrice(orders[0].total)}).`, time: formatDate(orders[0].createdAt) });
      const profile = getUserProfile(currentUser.id);
      if (!profile.address || !profile.phone) items.push({ id: 'profile', icon: 'ri-map-pin-line', title: 'Complete delivery details', text: 'Add your delivery details for faster checkout.', time: 'Reminder' });
    }
    return items;
  }

  function renderNotifBadge() {
    const count = getNotifications().length;
    const readKey = 'dailyfit_notif_read_' + (currentUser ? currentUser.id : 'guest');
    const readCount = Number(localStorage.getItem(readKey) || 0);
    const unread = Math.max(0, count - readCount);
    if (dom.notifBadge) {
      dom.notifBadge.textContent = unread > 0 ? String(unread) : '';
      dom.notifBadge.classList.toggle('show', unread > 0);
    }
  }

  function openNotifications() {
    renderNotifications();
    openSheet(dom.notifSheet);
    const count = getNotifications().length;
    const readKey = 'dailyfit_notif_read_' + (currentUser ? currentUser.id : 'guest');
    localStorage.setItem(readKey, String(count));
    renderNotifBadge();
  }

  function renderNotifications() {
    if (!dom.notifList) return;
    const items = getNotifications();
    dom.notifList.innerHTML = items.map(item => `
      <div class="notif-item">
        <div class="notif-icon"><i class="${item.icon}"></i></div>
        <div class="notif-body">
          <div class="notif-top">
            <p class="notif-title">${escapeHTML(item.title)}</p>
            <span class="notif-time">${escapeHTML(item.time)}</span>
          </div>
          <p class="notif-text">${escapeHTML(item.text)}</p>
        </div>
      </div>
    `).join('');
  }

  function renderHeader() {
    if (!currentUser) return;
    const name = (getUserProfile(currentUser.id).name || currentUser.name || 'there').trim();
    const firstName = name.split(/\s+/)[0] || 'there';
    dom.greetingName.textContent = firstName;
    if (dom.avatarInitial) dom.avatarInitial.textContent = getInitial(name);
    renderNotifBadge();
  }

  function renderHome() {
    const filtered = activeCategory === 'all'
      ? PRODUCTS
      : PRODUCTS.filter(p => p.category === activeCategory);
    dom.productGrid.innerHTML = filtered.map(productCardHTML).join('');
    dom.productCount.textContent = filtered.length + (filtered.length === 1 ? ' product' : ' products');
    bindProductCardEvents(dom.productGrid);
  }

  function renderSearch() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = PRODUCTS.filter(p => {
      const matchesCategory = searchCategory === 'all' || p.category === searchCategory;
      const hay = (p.name + ' ' + p.category + ' ' + p.description).toLowerCase();
      const matchesQuery = !q || hay.includes(q);
      return matchesCategory && matchesQuery;
    });

    dom.searchGrid.innerHTML = filtered.map(productCardHTML).join('');
    bindProductCardEvents(dom.searchGrid);

    const labelParts = [];
    if (searchCategory !== 'all') labelParts.push(searchCategory);
    if (q) labelParts.push('"' + searchQuery.trim() + '"');
    dom.searchCount.textContent = filtered.length === 0
      ? 'No results'
      : `Showing ${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}${labelParts.length ? ' for ' + labelParts.join(' ï¿½ ') : ''}`;

    dom.searchEmpty.classList.toggle('hidden', filtered.length !== 0);
    dom.searchGrid.classList.toggle('hidden', filtered.length === 0);
  }

  function productCardHTML(p) {
    const wished = currentUser && getUserWishlist(currentUser.id).includes(p.id);
    return `
      <article class="product-card" data-product-id="${p.id}" tabindex="0" role="button" aria-label="Open ${escapeHTML(p.name)} details">
        <div class="product-media">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">
          <button class="wish-btn ${wished ? 'active' : ''}" data-wish-id="${p.id}" aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}">
            <i class="${wished ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
          </button>
        </div>
        <div class="product-body">
          <p class="product-category">${escapeHTML(p.category)}</p>
          <h3 class="product-name">${escapeHTML(p.name)}</h3>
          ${p.badge ? `<span class="product-badge">${escapeHTML(p.badge)}</span>` : ''}
          <div class="product-bottom">
            <span class="product-price">${formatPrice(p.price)}</span>
            <button class="card-add-btn" data-add-id="${p.id}" aria-label="Add ${escapeHTML(p.name)} to cart">
              <i class="ri-shopping-bag-line"></i>
            </button>
          </div>
          <button class="card-buy-btn" data-buy-id="${p.id}" aria-label="Buy ${escapeHTML(p.name)} now">Buy Now</button>
        </div>
      </article>
    `;
  }

  function bindProductCardEvents(root) {
    // card click -> details
    $$('.product-card', root).forEach(card => {
      const open = () => openProductSheet(card.dataset.productId);
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-wish-id]') || e.target.closest('[data-add-id]') || e.target.closest('[data-buy-id]')) return;
        open();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('[data-wish-id]') || e.target.closest('[data-add-id]') || e.target.closest('[data-buy-id]')) return;
          e.preventDefault();
          open();
        }
      });
    });

    // wishlist buttons
    $$('[data-wish-id]', root).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(btn.dataset.wishId);
      });
    });

    // quick add buttons
    $$('[data-add-id]', root).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(btn.dataset.addId, 1);
      });
    });

    // buy now buttons
    $$('[data-buy-id]', root).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        buyNow(btn.dataset.buyId);
      });
    });
  }

  function renderCart() {
    if (!currentUser) return;
    const cart = getUserCart(currentUser.id);
    if (cart.length === 0) {
      dom.cartItems.innerHTML = '';
      dom.cartEmpty.classList.remove('hidden');
      dom.cartSummary.classList.add('hidden');
      return;
    }

    dom.cartEmpty.classList.add('hidden');
    dom.cartSummary.classList.remove('hidden');

    dom.cartItems.innerHTML = cart.map(item => {
      const p = getProduct(item.productId);
      if (!p) return '';
      return `
        <div class="cart-item" data-cart-id="${p.id}">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" class="cart-item-img">
          <div class="cart-item-body">
            <div class="cart-item-top">
              <div style="min-width:0;">
                <h3 class="cart-item-name">${escapeHTML(p.name)}</h3>
                <p class="cart-item-meta">${escapeHTML(p.category)}</p>
              </div>
              <button class="cart-remove" data-remove-id="${p.id}" aria-label="Remove ${escapeHTML(p.name)}">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
            <div class="cart-item-bottom">
              <span class="cart-item-price">${formatPrice(p.price)}</span>
              <div class="qty-control">
                <button class="qty-btn" data-cart-dec="${p.id}" aria-label="Decrease quantity"><i class="ri-subtract-line"></i></button>
                <span class="qty-value">${item.qty}</span>
                <button class="qty-btn" data-cart-inc="${p.id}" aria-label="Increase quantity"><i class="ri-add-line"></i></button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // bind cart controls
    $$('[data-remove-id]', dom.cartItems).forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(btn.dataset.removeId));
    });
    $$('[data-cart-dec]', dom.cartItems).forEach(btn => {
      btn.addEventListener('click', () => updateCartQty(btn.dataset.cartDec, -1));
    });
    $$('[data-cart-inc]', dom.cartItems).forEach(btn => {
      btn.addEventListener('click', () => updateCartQty(btn.dataset.cartInc, 1));
    });

    const subtotal = cartSubtotal(currentUser.id);
    const delivery = deliveryFor(subtotal);
    dom.cartSubtotal.textContent = formatPrice(subtotal);
    dom.cartDelivery.textContent = delivery === 0 ? 'Free' : formatPrice(delivery);
    dom.cartTotal.textContent = formatPrice(subtotal + delivery);
  }

  function renderCartBadge() {
    if (!currentUser) {
      dom.navCartBadge.textContent = '0';
      dom.navCartBadge.classList.remove('show');
      return;
    }
    const count = cartItemCount(currentUser.id);
    dom.navCartBadge.textContent = String(count);
    dom.navCartBadge.classList.toggle('show', count > 0);
  }

  function setOrderTab(tab) {
    activeOrderTab = tab;
    $$('.order-tab', dom.orderTabs).forEach(btn => btn.classList.toggle('active', btn.dataset.orderTab === tab));
    renderOrders();
  }

  function updateOrderStatus(orderId, nextStatus) {
    if (!currentUser) return;
    const order = getUserOrders(currentUser.id).find(o => o.id === orderId);
    if (!order) return;
    normalizeOrder(order);
    order.status = nextStatus;
    if (nextStatus === 'to-receive') order.shippedAt = new Date().toISOString();
    if (nextStatus === 'to-review') order.receivedAt = new Date().toISOString();
    if (nextStatus === 'completed') { order.reviewSubmitted = true; order.reviewedAt = new Date().toISOString(); }
    if (nextStatus === 'return-requested') order.returnRequestedAt = new Date().toISOString();
    saveDB();
    renderOrders();
    renderProfile();
    renderNotifBadge();
  }

  function updateOrderTabCounts() {
    if (!currentUser) return;
    const all = getUserOrders(currentUser.id).map(normalizeOrder);
    const counts = {
      'to-ship': all.filter(o => o.status === 'to-ship').length,
      'to-receive': all.filter(o => o.status === 'to-receive').length,
      'to-review': all.filter(o => o.status === 'to-review').length,
      'returns': all.filter(o => o.status === 'return-requested').length
    };
    Object.keys(counts).forEach(key => {
      const el = document.getElementById('count-' + key);
      if (el) el.textContent = String(counts[key]);
    });
  }

  function renderOrders() {
    if (!currentUser) return;
    getUserOrders(currentUser.id).forEach(normalizeOrder);
    updateOrderTabCounts();
    const orders = getOrdersByTab(currentUser.id, activeOrderTab);
    $$('.order-tab', dom.orderTabs).forEach(btn => btn.classList.toggle('active', btn.dataset.orderTab === activeOrderTab));

    const emptyCopy = {
      'to-ship': ['No orders to ship', 'Orders waiting to be shipped will appear here.'],
      'to-receive': ['No orders to receive', 'Orders on the way will appear here.'],
      'to-review': ['No orders to review', 'Delivered orders you can review will appear here.'],
      'returns': ['No return requests', 'Items you requested to return will appear here.']
    };
    const [title, msg] = emptyCopy[activeOrderTab] || emptyCopy['to-ship'];

    if (orders.length === 0) {
      dom.ordersList.innerHTML = '';
      dom.ordersEmpty.classList.remove('hidden');
      if (dom.ordersEmptyTitle) dom.ordersEmptyTitle.textContent = title;
      if (dom.ordersEmptyMsg) dom.ordersEmptyMsg.textContent = msg;
      return;
    }
    dom.ordersEmpty.classList.add('hidden');

    dom.ordersList.innerHTML = orders.map(order => {
      normalizeOrder(order);
      const thumbItems = order.items.slice(0, 4);
      const more = order.items.length - thumbItems.length;
      const thumbs = thumbItems.map(it => {
        const p = getProduct(it.productId);
        const src = p ? p.image : (it.image || '');
        const name = escapeHTML(it.name || 'Product');
        const pid = escapeHTML(it.productId || '');
        return `<button type="button" class="order-thumb-btn" data-order-product-id="${pid}" aria-label="View ${escapeHTML(it.name || 'product')}"><img class="order-thumb" src="${escapeHTML(src)}" alt="${name}"></button>`;
      }).join('') + (more > 0 ? `<div class="order-thumb-more">+${more}</div>` : '');

      const itemLines = order.items.map(it => {
        const qty = Number(it.qty) || 0;
        const name = escapeHTML(it.name || 'Product');
        return `<li class="order-item-line"><span class="order-item-qty">${qty}x</span><span class="order-item-name">${name}</span></li>`;
      }).join('');

      let actions = '';
      if (order.status === 'to-ship') {
        actions = `<button class="btn btn-secondary btn-sm" data-order-action="ship" data-order-id="${order.id}">Mark as Shipped</button>`;
      } else if (order.status === 'to-receive') {
        actions = `<button class="btn btn-primary btn-sm" data-order-action="receive" data-order-id="${order.id}">Order Received</button>`;
      } else if (order.status === 'to-review') {
        actions = `
          <button class="btn btn-secondary btn-sm" data-order-action="review" data-order-id="${order.id}">${order.reviewSubmitted ? 'Reviewed' : 'Mark Reviewed'}</button>
          <button class="btn btn-ghost btn-sm" data-order-action="return" data-order-id="${order.id}">Request Return</button>
        `;
      } else if (order.status === 'completed') {
        actions = `<span class="order-note"><i class="ri-check-line"></i> Review completed</span>`;
      } else if (order.status === 'return-requested') {
        actions = `<span class="order-note warn"><i class="ri-arrow-go-back-line"></i> Return requested</span>`;
      }

      return `
        <article class="order-card">
          <div class="order-top">
            <div>
              <p class="order-id">${escapeHTML(order.id)}</p>
              <p class="order-date">${escapeHTML(formatDate(order.createdAt))}</p>
            </div>
            <span class="order-status status-${escapeHTML(order.status)}">${escapeHTML(orderStatusLabel(order.status))}</span>
          </div>
          <div class="order-main">
            <div class="order-thumbs">${thumbs}</div>
            <div class="order-items-detail">
              <p class="order-meta-label">Items</p>
              <ul class="order-item-list">${itemLines}</ul>
            </div>
          </div>
          <div class="order-meta">
            <div>
              <p class="order-meta-label">Payment</p>
              <p class="order-meta-value">${escapeHTML(order.paymentMethod || 'N/A')}</p>
            </div>
            <div>
              <p class="order-meta-label" style="text-align:right;">Total</p>
              <p class="order-total">${formatPrice(order.total)}</p>
            </div>
          </div>
          ${actions ? `<div class="order-actions">${actions}</div>` : ''}
        </article>
      `;
    }).join('');

    $$('[data-order-product-id]', dom.ordersList).forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pid = el.getAttribute('data-order-product-id');
        if (pid) openProductSheet(pid);
      });
    });

    $$('[data-order-action]', dom.ordersList).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.orderId;
        const action = btn.dataset.orderAction;
        if (action === 'ship') { updateOrderStatus(id, 'to-receive'); showToast('Order marked as shipped.'); setOrderTab('to-receive'); }
        if (action === 'receive') { updateOrderStatus(id, 'to-review'); showToast('Order marked as received.'); setOrderTab('to-review'); }
        if (action === 'review') { openReviewModal(id); }
        if (action === 'return') {
          openConfirm({
            title: 'Request return?',
            message: 'This will mark the order as a return request (demo).',
            okText: 'Request return',
            danger: false,
            onOk: () => { updateOrderStatus(id, 'return-requested'); showToast('Return request submitted.'); setOrderTab('returns'); }
          });
        }
      });
    });
  }
  function renderProfile() {
    if (!currentUser) return;
    const profile = getUserProfile(currentUser.id);
    const name = profile.name || currentUser.name;
    dom.profileInitial.textContent = getInitial(name);
    dom.profileName.textContent = name;
    dom.profileEmail.textContent = currentUser.email;
    dom.profileBadge.textContent = currentUser.isDemo ? 'Demo account' : 'Local account';
    dom.statOrders.textContent = String(getUserOrders(currentUser.id).length);
    dom.statCart.textContent = String(cartItemCount(currentUser.id));
    dom.statWishlist.textContent = String(getUserWishlist(currentUser.id).length);
  }

  function syncCategoryChips() {
    $$('.cat-chip', dom.categoryList).forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === activeCategory);
    });
  }

  function syncFilterPills() {
    $$('.filter-pill', dom.searchFilters).forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === searchCategory);
    });
  }
  // -------------------- CATALOG / PRODUCT SHEET --------------------
  function starsHTML(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    let out = '';
    for (let i = 0; i < 5; i++) {
      if (i < full) out += '<i class="ri-star-fill"></i>';
      else if (i === full && half) out += '<i class="ri-star-half-fill"></i>';
      else out += '<i class="ri-star-line"></i>';
    }
    return out;
  }

  function loadStoredReviews() {
    try {
      const raw = localStorage.getItem(REVIEWS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) { return {}; }
  }
  function saveStoredReviews(map) { localStorage.setItem(REVIEWS_KEY, JSON.stringify(map)); }
  function getProductReviews(product) {
    const stored = loadStoredReviews();
    const userReviews = Array.isArray(stored[product.id]) ? stored[product.id] : [];
    const base = Array.isArray(product.reviewList) ? product.reviewList.map(r => ({ ...r, source: 'preset' })) : [];
    return [...userReviews.map(r => ({ ...r, source: 'user' })), ...base];
  }

  function setReviewRating(rating) {
    selectedReviewRating = rating;
    if (!dom.reviewStarPicker) return;
    $$('.star-pick', dom.reviewStarPicker).forEach(btn => {
      const val = Number(btn.dataset.rate || 0);
      btn.classList.toggle('active', val <= rating);
      btn.setAttribute('aria-pressed', val <= rating ? 'true' : 'false');
    });
  }

  function renderProductReviews(product) {
    if (!dom.sheetReviews) return;
    const list = getProductReviews(product);
    dom.sheetReviews.innerHTML = list.map(r => `
      <div class="review-item ${r.source === 'user' ? 'review-item-user' : ''}">
        <div class="review-top">
          <div>
            <p class="review-name">${escapeHTML(r.name || 'You')}</p>
            <div class="review-stars" aria-label="${Number(r.stars) || 0} out of 5 stars">${starsHTML(Number(r.stars) || 0)}</div>
          </div>
          <span class="review-badge">${r.source === 'user' ? 'Your review' : 'Verified'}</span>
        </div>
        <p class="review-text">${escapeHTML(r.text || '')}</p>
      </div>
    `).join('');
  }

  function submitReview() {
    if (!selectedProduct) return;
    if (!currentUser) { dom.reviewError.textContent = 'Please sign in to leave a review.'; return; }
    const text = (dom.reviewText.value || '').trim();
    if (!selectedReviewRating) { dom.reviewError.textContent = 'Please select a star rating.'; return; }
    if (!text) { dom.reviewError.textContent = 'Please write your review.'; dom.reviewText.focus(); return; }
    if (text.length < 8) { dom.reviewError.textContent = 'Please add a bit more detail to your review.'; dom.reviewText.focus(); return; }

    const stored = loadStoredReviews();
    const list = Array.isArray(stored[selectedProduct.id]) ? stored[selectedProduct.id] : [];
    const name = ((getUserProfile(currentUser.id).name || currentUser.name || 'You').trim()) || 'You';
    list.unshift({ name, stars: selectedReviewRating, text, createdAt: new Date().toISOString() });
    stored[selectedProduct.id] = list.slice(0, 10);
    saveStoredReviews(stored);

    dom.reviewText.value = '';
    dom.reviewError.textContent = '';
    setReviewRating(0);
    renderProductReviews(selectedProduct);
    showToast('Review submitted. Thanks for your feedback!');
  }

  function setReviewModalRating(rating) {
    reviewModalRating = rating;
    if (!dom.reviewModalStars) return;
    $$('.star-pick', dom.reviewModalStars).forEach(btn => {
      const val = Number(btn.dataset.rate || 0);
      btn.classList.toggle('active', val <= rating);
    });
  }
  function openReviewModal(orderId) {
    if (!currentUser) return;
    const order = getUserOrders(currentUser.id).map(normalizeOrder).find(o => o.id === orderId);
    if (!order) return;
    reviewModalOrderId = orderId;
    setReviewModalRating(0);
    dom.reviewModalText.value = '';
    dom.reviewModalError.textContent = '';
    const names = order.items.map(i => i.name).filter(Boolean);
    dom.reviewModalTitle.textContent = 'Review your order';
    dom.reviewModalMeta.textContent = `${order.id} • ${names.slice(0,2).join(', ')}${names.length > 2 ? ` +${names.length - 2} more` : ''}`;
    dom.reviewModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
  function closeReviewModal() {
    if (!dom.reviewModal) return;
    dom.reviewModal.classList.add('hidden');
    reviewModalOrderId = null;
    reviewModalRating = 0;
    if (dom.productSheet.classList.contains('hidden') &&
        dom.checkoutSheet.classList.contains('hidden') &&
        (!dom.notifSheet || dom.notifSheet.classList.contains('hidden')) &&
        dom.confirmModal.classList.contains('hidden') &&
        dom.successOverlay.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }
  function submitOrderReview() {
    if (!currentUser || !reviewModalOrderId) return;
    const order = getUserOrders(currentUser.id).find(o => o.id === reviewModalOrderId);
    if (!order) return;
    const text = (dom.reviewModalText.value || '').trim();
    if (!reviewModalRating) { dom.reviewModalError.textContent = 'Please select a star rating.'; return; }
    if (!text) { dom.reviewModalError.textContent = 'Please write your review.'; dom.reviewModalText.focus(); return; }
    if (text.length < 8) { dom.reviewModalError.textContent = 'Please add a bit more detail to your review.'; dom.reviewModalText.focus(); return; }

    const stored = loadStoredReviews();
    const name = ((getUserProfile(currentUser.id).name || currentUser.name || 'You').trim()) || 'You';
    order.items.forEach(it => {
      if (!it.productId) return;
      const list = Array.isArray(stored[it.productId]) ? stored[it.productId] : [];
      list.unshift({ name, stars: reviewModalRating, text, createdAt: new Date().toISOString(), orderId: order.id });
      stored[it.productId] = list.slice(0, 10);
    });
    saveStoredReviews(stored);

    order.reviewSubmitted = true;
    order.status = 'completed';
    order.reviewedAt = new Date().toISOString();
    order.review = { stars: reviewModalRating, text };
    saveDB();

    closeReviewModal();
    renderOrders();
    renderProfile();
    renderNotifBadge();
    if (selectedProduct) renderProductReviews(selectedProduct);
    showToast('Review submitted. Thank you!');
  }

  function openProductSheet(productId) {
    const p = getProduct(productId);
    if (!p) return;
    selectedProduct = p;
    selectedQty = 1;
    dom.sheetImg.src = p.image;
    dom.sheetImg.alt = p.name;
    dom.sheetCategory.textContent = p.category;
    dom.sheetTitle.textContent = p.name;
    dom.sheetPrice.textContent = formatPrice(p.price);
    dom.sheetRatingText.textContent = `${p.rating.toFixed(1)} (${p.reviews} reviews)`;
    dom.sheetDesc.textContent = p.description;
    dom.sheetQty.textContent = '1';
    if (dom.reviewText) dom.reviewText.value = '';
    if (dom.reviewError) dom.reviewError.textContent = '';
    setReviewRating(0);
    renderProductReviews(p);
    syncSheetWish();
    openSheet(dom.productSheet);
  }

  function closeProductSheet() {
    closeSheet(dom.productSheet);
    selectedProduct = null;
    selectedQty = 1;
  }

  function syncSheetWish() {
    if (!currentUser || !selectedProduct) return;
    const wished = getUserWishlist(currentUser.id).includes(selectedProduct.id);
    dom.sheetWish.classList.toggle('active', wished);
    dom.sheetWish.innerHTML = `<i class="${wished ? 'ri-heart-fill' : 'ri-heart-line'}"></i>`;
    dom.sheetWish.setAttribute('aria-label', wished ? 'Remove from wishlist' : 'Add to wishlist');
  }

  function setSheetQty(next) {
    selectedQty = Math.max(1, Math.min(99, next));
    dom.sheetQty.textContent = String(selectedQty);
  }

  function buyNow(productId, qty = 1) {
    if (!currentUser) return;
    const p = getProduct(productId);
    if (!p) return;
    const cart = getUserCart(currentUser.id);
    const existing = cart.find(i => i.productId === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ productId, qty, addedAt: new Date().toISOString() });
    }
    saveDB();
    renderCartBadge();
    renderCart();
    renderProfile();
    showView('cart');
    openCheckout();
  }

  // -------------------- CART ACTIONS --------------------
  function addToCart(productId, qty) {
    if (!currentUser) return;
    const p = getProduct(productId);
    if (!p) return;
    const cart = getUserCart(currentUser.id);
    const existing = cart.find(i => i.productId === productId);
    if (existing) {
      existing.qty += qty;
      showToast(`Updated ${p.name} quantity in cart.`);
    } else {
      cart.push({ productId, qty, addedAt: new Date().toISOString() });
      showToast(`${p.name} added to cart.`);
    }
    saveDB();
    renderCartBadge();
    // refresh current view if needed
    refreshActiveView();
  }

  function removeFromCart(productId) {
    if (!currentUser) return;
    const cart = getUserCart(currentUser.id);
    const idx = cart.findIndex(i => i.productId === productId);
    if (idx === -1) return;
    const p = getProduct(productId);
    cart.splice(idx, 1);
    saveDB();
    renderCart();
    renderCartBadge();
    renderProfile();
    showToast(`${p ? p.name : 'Item'} removed from cart.`);
  }

  function updateCartQty(productId, delta) {
    if (!currentUser) return;
    const cart = getUserCart(currentUser.id);
    const item = cart.find(i => i.productId === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(productId);
      return;
    }
    saveDB();
    renderCart();
    renderCartBadge();
    renderProfile();
  }

  function clearCart() {
    if (!currentUser) return;
    const cart = getUserCart(currentUser.id);
    if (cart.length === 0) {
      showToast('Your cart is already empty.');
      return;
    }
    confirmAction('Clear cart', 'Remove all items from your cart?', () => {
      db.carts[currentUser.id] = [];
      saveDB();
      renderCart();
      renderCartBadge();
      renderProfile();
      showToast('Cart cleared.');
    }, 'Clear cart');
  }

  // -------------------- WISHLIST --------------------
  function toggleWishlist(productId) {
    if (!currentUser) return;
    const list = getUserWishlist(currentUser.id);
    const idx = list.indexOf(productId);
    const p = getProduct(productId);
    if (idx === -1) {
      list.push(productId);
      showToast(`${p ? p.name : 'Item'} saved to wishlist.`);
    } else {
      list.splice(idx, 1);
      showToast(`${p ? p.name : 'Item'} removed from wishlist.`);
    }
    saveDB();
    // Update any visible heart buttons
    syncWishlistButtons(productId);
    syncSheetWish();
    renderProfile();
    const wishView = document.getElementById('view-wishlist');
    if (wishView && !wishView.classList.contains('hidden')) renderWishlist();
  }

  function syncWishlistButtons(productId) {
    const wished = currentUser && getUserWishlist(currentUser.id).includes(productId);
    $$(`[data-wish-id="${CSS.escape(productId)}"]`).forEach(btn => {
      btn.classList.toggle('active', wished);
      btn.innerHTML = `<i class="${wished ? 'ri-heart-fill' : 'ri-heart-line'}"></i>`;
      btn.setAttribute('aria-label', wished ? 'Remove from wishlist' : 'Add to wishlist');
    });
  }

  function openWishlist() {
    renderWishlist();
    showView('wishlist');
  }

  function renderWishlist() {
    if (!currentUser) return;
    const ids = getUserWishlist(currentUser.id);
    if (ids.length === 0) {
      dom.wishlistItems.innerHTML = '';
      dom.wishlistEmpty.classList.remove('hidden');
      return;
    }
    dom.wishlistEmpty.classList.add('hidden');
    dom.wishlistItems.innerHTML = ids.map(id => {
      const p = getProduct(id);
      if (!p) return '';
      return `
        <div class="wish-item" data-wish-open="${p.id}" role="button" tabindex="0" aria-label="Open ${escapeHTML(p.name)}">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" class="wish-item-img">
          <div class="wish-item-body">
            <p class="wish-item-name">${escapeHTML(p.name)}</p>
            <p class="wish-item-price">${formatPrice(p.price)}</p>
          </div>
          <div class="wish-item-actions">
            <button class="wish-action-btn" data-wish-add="${p.id}" aria-label="Add to cart"><i class="ri-shopping-cart-2-line"></i></button>
            <button class="wish-action-btn remove" data-wish-remove="${p.id}" aria-label="Remove from wishlist"><i class="ri-close-line"></i></button>
          </div>
        </div>
      `;
    }).join('');

    $$('[data-wish-open]', dom.wishlistItems).forEach(item => {
      const open = () => openProductSheet(item.dataset.wishOpen);
      item.addEventListener('click', (e) => {
        if (e.target.closest('[data-wish-add]') || e.target.closest('[data-wish-remove]')) return;
        open();
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('[data-wish-add]') || e.target.closest('[data-wish-remove]')) return;
          e.preventDefault();
          open();
        }
      });
    });

    $$('[data-wish-add]', dom.wishlistItems).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(btn.dataset.wishAdd, 1);
      });
    });
    $$('[data-wish-remove]', dom.wishlistItems).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(btn.dataset.wishRemove);
      });
    });
  }

  // -------------------- CHECKOUT / ORDERS --------------------
  function openCheckout() {
    if (!currentUser) return;
    const cart = getUserCart(currentUser.id);
    if (cart.length === 0) {
      showToast('Your cart is empty.');
      return;
    }
    const profile = getUserProfile(currentUser.id);
    dom.chkName.value = profile.name || currentUser.name || '';
    dom.chkPhone.value = profile.phone || '';
    dom.chkAddress.value = profile.address || '';
    dom.checkoutError.textContent = '';
    renderCheckoutSummary();
    openSheet(dom.checkoutSheet);
  }

  function closeCheckout() {
    closeSheet(dom.checkoutSheet);
  }

  function renderCheckoutSummary() {
    if (!currentUser) return;
    const cart = getUserCart(currentUser.id);
    dom.checkoutItems.innerHTML = cart.map(item => {
      const p = getProduct(item.productId);
      if (!p) return '';
      return `
        <div class="checkout-item">
          <div class="checkout-item-left">
            <span class="checkout-item-qty">x${item.qty}</span>
            <span class="checkout-item-name">${escapeHTML(p.name)}</span>
          </div>
          <span class="checkout-item-price">${formatPrice(p.price * item.qty)}</span>
        </div>
      `;
    }).join('');

    const subtotal = cartSubtotal(currentUser.id);
    const delivery = deliveryFor(subtotal);
    dom.checkoutSubtotal.textContent = formatPrice(subtotal);
    dom.checkoutDelivery.textContent = delivery === 0 ? 'Free' : formatPrice(delivery);
    dom.checkoutTotal.textContent = formatPrice(subtotal + delivery);
  }

  function getSelectedPayment() {
    const checked = document.querySelector('input[name="payment"]:checked');
    return checked ? checked.value : 'Cash on Delivery';
  }

  function orderStatusLabel(status) {
    const map = {
      'to-ship': 'To Ship',
      'to-receive': 'To Receive',
      'to-review': 'To Review',
      'completed': 'Completed',
      'return-requested': 'Return Requested'
    };
    return map[status] || status || 'To Ship';
  }

  function normalizeOrder(order) {
    if (!order.status || order.status === 'Placed') order.status = 'to-ship';
    if (!order.statusKey) {
      // map legacy
      if (order.status === 'To Ship') order.status = 'to-ship';
      if (order.status === 'To Receive') order.status = 'to-receive';
      if (order.status === 'To Review') order.status = 'to-review';
    }
    return order;
  }

  function getOrdersByTab(userId, tab) {
    return getUserOrders(userId)
      .map(normalizeOrder)
      .filter(o => {
        if (tab === 'returns') return o.status === 'return-requested';
        if (tab === 'to-review') return o.status === 'to-review' || o.status === 'completed';
        return o.status === tab;
      })
      .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function placeOrder() {
    if (!currentUser) return;
    const cart = getUserCart(currentUser.id);
    if (cart.length === 0) {
      dom.checkoutError.textContent = 'Your cart is empty.';
      return;
    }
    const name = dom.chkName.value.trim();
    const phone = dom.chkPhone.value.trim();
    const address = dom.chkAddress.value.trim();

    if (!name) { dom.checkoutError.textContent = 'Please enter the recipient name.'; dom.chkName.focus(); return; }
    if (!phone) { dom.checkoutError.textContent = 'Please enter a phone number.'; dom.chkPhone.focus(); return; }
    if (!address) { dom.checkoutError.textContent = 'Please enter a delivery address.'; dom.chkAddress.focus(); return; }

    // Save profile delivery details for convenience
    const profile = getUserProfile(currentUser.id);
    profile.name = name;
    profile.phone = phone;
    profile.address = address;

    const subtotal = cartSubtotal(currentUser.id);
    const delivery = deliveryFor(subtotal);
    const total = subtotal + delivery;
    const paymentMethod = getSelectedPayment();

    const order = {
      id: 'DF-' + Date.now().toString().slice(-6) + Math.random().toString(36).slice(2,5).toUpperCase(),
      createdAt: new Date().toISOString(),
      status: 'to-ship',
      items: cart.map(item => {
        const p = getProduct(item.productId);
        return {
          productId: item.productId,
          name: p ? p.name : 'Product',
          price: p ? p.price : 0,
          qty: item.qty,
          image: p ? p.image : ''
        };
      }),
      subtotal,
      delivery,
      total,
      paymentMethod,
      deliveryDetails: { name, phone, address },
      reviewSubmitted: false,
      returnReason: ''
    };

    getUserOrders(currentUser.id).push(order);
    db.carts[currentUser.id] = [];
    saveDB();

    closeCheckout();
    renderCart();
    renderCartBadge();
    renderOrders();
    renderProfile();
    renderHeader();
    renderNotifBadge();
    showSuccess(order);
  }

  function showSuccess(order) {
    dom.successOrderId.textContent = order.id;
    dom.successTotal.textContent = formatPrice(order.total);
    dom.successPayment.textContent = order.paymentMethod;
    dom.successOverlay.classList.remove('hidden');
  }

  function hideSuccess() {
    dom.successOverlay.classList.add('hidden');
  }
  function renderDeliveryDetails() {
    if (!currentUser) return;
    const profile = getUserProfile(currentUser.id);
    dom.deliveryName.value = profile.name || currentUser.name || '';
    dom.deliveryPhone.value = profile.phone || '';
    dom.deliveryAddress.value = profile.address || '';
    dom.deliveryError.textContent = '';
  }

  function saveDeliveryDetails() {
    if (!currentUser) return;
    const name = dom.deliveryName.value.trim();
    const phone = dom.deliveryPhone.value.trim();
    const address = dom.deliveryAddress.value.trim();
    if (!name) { dom.deliveryError.textContent = 'Please enter your full name.'; dom.deliveryName.focus(); return; }
    if (!phone) { dom.deliveryError.textContent = 'Please enter a phone number.'; dom.deliveryPhone.focus(); return; }
    if (!address) { dom.deliveryError.textContent = 'Please enter a delivery address.'; dom.deliveryAddress.focus(); return; }
    const profile = getUserProfile(currentUser.id);
    profile.name = name;
    profile.phone = phone;
    profile.address = address;
    saveDB();
    renderHeader();
    renderProfile();
    showToast('Delivery details saved.');
  }

  // -------------------- SHEETS / MODALS / TOAST --------------------
  function openSheet(el) {
    if (!el) return;
    el.classList.remove('hidden');
    el.setAttribute('aria-hidden', 'false');
    const sheet = el.querySelector('.sheet');
    if (sheet) { sheet.style.transition = ''; sheet.style.transform = ''; sheet.scrollTop = 0; }
    document.body.style.overflow = 'hidden';
  }
  function closeSheet(el) {
    if (!el) return;
    const sheet = el.querySelector('.sheet');
    if (sheet) { sheet.style.transition = ''; sheet.style.transform = ''; }
    el.classList.add('hidden');
    el.setAttribute('aria-hidden', 'true');
    // only restore scroll if no other overlays are open
    if (dom.productSheet.classList.contains('hidden') &&
        dom.checkoutSheet.classList.contains('hidden') &&
        (!dom.notifSheet || dom.notifSheet.classList.contains('hidden')) &&
        (!dom.wishlistSheet || dom.wishlistSheet.classList.contains('hidden')) &&
        (!dom.reviewModal || dom.reviewModal.classList.contains('hidden')) &&
        dom.confirmModal.classList.contains('hidden') &&
        dom.successOverlay.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }
  function closeAllSheets() {
    [dom.productSheet, dom.checkoutSheet, dom.notifSheet].forEach(el => { if (el && !el.classList.contains('hidden')) closeSheet(el); });
    dom.confirmModal.classList.add('hidden');
    if (dom.reviewModal) dom.reviewModal.classList.add('hidden');
    dom.successOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function bindSheetDrag(overlay, handle, onClose) {
    if (!overlay || !handle) return;
    const sheet = overlay.querySelector('.sheet');
    if (!sheet) return;
    let startY = 0;
    let dy = 0;
    let dragging = false;

    const onStart = (e) => {
      if (overlay.classList.contains('hidden')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      startY = e.clientY;
      dy = 0;
      sheet.style.transition = 'none';
      handle.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      dy = Math.max(0, e.clientY - startY); // only down from current position
      sheet.style.transform = `translateY(${dy}px)`;
    };
    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      sheet.style.transition = 'transform 0.2s ease';
      if (dy > 120) {
        sheet.style.transform = '';
        onClose();
      } else {
        sheet.style.transform = '';
      }
      setTimeout(() => { if (!overlay.classList.contains('hidden')) { sheet.style.transition = ''; } }, 210);
    };

    handle.addEventListener('pointerdown', onStart);
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onEnd);
    handle.addEventListener('pointercancel', onEnd);
  }

  function confirmAction(title, message, onOk, okLabel = 'Confirm') {
    dom.confirmTitle.textContent = title;
    dom.confirmMsg.textContent = message;
    dom.confirmOk.textContent = okLabel;
    pendingConfirmAction = onOk;
    dom.confirmModal.classList.remove('hidden');
  }
  function openConfirm({ title, message, okText = 'Confirm', cancelText = 'Cancel', danger = false, onOk = null }) {
    dom.confirmTitle.textContent = title || 'Are you sure?';
    dom.confirmMsg.textContent = message || '';
    dom.confirmOk.textContent = okText;
    dom.confirmCancel.textContent = cancelText;
    dom.confirmOk.className = 'btn ' + (danger ? 'btn-danger' : 'btn-primary');
    pendingConfirmAction = onOk;
    dom.confirmModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeConfirm() {
    dom.confirmModal.classList.add('hidden');
    pendingConfirmAction = null;
    if (dom.productSheet.classList.contains('hidden') &&
        dom.checkoutSheet.classList.contains('hidden') &&
        (!dom.notifSheet || dom.notifSheet.classList.contains('hidden')) &&
        (!dom.wishlistSheet || dom.wishlistSheet.classList.contains('hidden')) &&
        (!dom.reviewModal || dom.reviewModal.classList.contains('hidden')) &&
        dom.successOverlay.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }

  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2400);
  }

  function refreshActiveView() {
    const visible = ['home', 'search', 'cart', 'orders', 'profile', 'wishlist', 'delivery'].find(v => {
      const el = $('view-' + v);
      return el && !el.classList.contains('hidden');
    }) || 'home';
    if (visible === 'home') renderHome();
    if (visible === 'search') renderSearch();
    if (visible === 'cart') renderCart();
    if (visible === 'orders') renderOrders();
    if (visible === 'profile') renderProfile();
    if (visible === 'wishlist') renderWishlist();
    if (visible === 'delivery') renderDeliveryDetails();
  }

  // -------------------- EVENTS --------------------
  function bindEvents() {
    // Auth
    dom.btnContinue.addEventListener('click', handleEmailContinue);
    dom.loginEmail.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleEmailContinue(); });
    dom.loginEmail.addEventListener('input', () => { dom.emailError.textContent = ''; });

    dom.btnBackEmail.addEventListener('click', () => {
      showAuthStep('email');
      dom.loginPassword.value = '';
      setTimeout(() => dom.loginEmail.focus(), 50);
    });

    dom.btnSignIn.addEventListener('click', handleSignIn);
    dom.loginPassword.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSignIn(); });
    dom.loginPassword.addEventListener('input', () => { dom.passwordError.textContent = ''; });

    dom.toggleLoginPassword.addEventListener('click', () => {
      const isHidden = dom.loginPassword.type === 'password';
      dom.loginPassword.type = isHidden ? 'text' : 'password';
      dom.toggleLoginPassword.innerHTML = isHidden ? '<i class="ri-eye-off-line"></i>' : '<i class="ri-eye-line"></i>';
    });

    dom.btnDemo.addEventListener('click', handleDemoLogin);

    dom.btnShowRegister.addEventListener('click', () => {
      dom.regName.value = '';
      dom.regEmail.value = dom.loginEmail.value.trim();
      dom.regPassword.value = '';
      showAuthStep('register');
      setTimeout(() => dom.regName.focus(), 50);
    });

    dom.btnBackLogin.addEventListener('click', () => showAuthStep('email'));
    dom.btnRegister.addEventListener('click', handleRegister);
    dom.regPassword.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleRegister(); });
    [dom.regName, dom.regEmail, dom.regPassword].forEach(inp => inp.addEventListener('input', () => { dom.registerError.textContent = ''; }));

    // Nav
    dom.navItems.forEach(btn => {
      btn.addEventListener('click', () => showView(btn.dataset.view));
    });

    // Home
    dom.goSearch.addEventListener('click', () => goToSearch());
    dom.btnShopNow.addEventListener('click', () => {
      document.querySelector('.section-head')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });


    dom.categoryList.addEventListener('click', (e) => {
      const chip = e.target.closest('.cat-chip');
      if (!chip) return;
      activeCategory = chip.dataset.category;
      syncCategoryChips();
      renderHome();
    });

    // Search
    const deliveryBack = $('delivery-back');
    const ordersBack = $('orders-back');
    const wishlistBack = $('wishlist-back');
    if (deliveryBack) deliveryBack.addEventListener('click', () => showView('profile'));
    if (ordersBack) ordersBack.addEventListener('click', () => showView('profile'));
    if (wishlistBack) wishlistBack.addEventListener('click', () => showView('profile'));
    dom.searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      dom.searchClear.classList.toggle('hidden', !searchQuery);
      renderSearch();
    });

    dom.searchClear.addEventListener('click', () => {
      searchQuery = '';
      dom.searchInput.value = '';
      dom.searchClear.classList.add('hidden');
      renderSearch();
      dom.searchInput.focus();
    });

    dom.searchFilters.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      searchCategory = pill.dataset.filter;
      syncFilterPills();
      renderSearch();
    });

    // Cart
    dom.btnClearCart.addEventListener('click', clearCart);
    dom.btnCheckout.addEventListener('click', openCheckout);
    dom.btnStartShopping.addEventListener('click', () => showView('home'));

    // Orders
    dom.btnOrdersShop.addEventListener('click', () => showView('home'));
    if (dom.orderTabs) {
      dom.orderTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-order-tab]');
        if (!btn) return;
        setOrderTab(btn.dataset.orderTab);
      });
    }

    // Profile
    dom.menuOrders.addEventListener('click', () => showView('orders'));
    dom.menuWishlist.addEventListener('click', openWishlist);
    dom.menuAddress.addEventListener('click', () => {
      showView('delivery');
    });
    dom.btnSaveDelivery.addEventListener('click', saveDeliveryDetails);
    [dom.deliveryName, dom.deliveryPhone, dom.deliveryAddress].forEach(inp => {
      inp.addEventListener('input', () => { dom.deliveryError.textContent = ''; });
    });

    dom.btnLogout.addEventListener('click', logout);

    // Notifications
    if (dom.btnOpenNotifs) dom.btnOpenNotifs.addEventListener('click', openNotifications);
    if (dom.notifBackdrop) dom.notifBackdrop.addEventListener('click', () => closeSheet(dom.notifSheet));
    if (dom.notifClose) dom.notifClose.addEventListener('click', () => closeSheet(dom.notifSheet));

    // Review modal
    if (dom.reviewModalStars) {
      dom.reviewModalStars.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rate]');
        if (!btn) return;
        setReviewModalRating(Number(btn.dataset.rate || 0));
        dom.reviewModalError.textContent = '';
      });
    }
    if (dom.reviewModalClose) dom.reviewModalClose.addEventListener('click', closeReviewModal);
    if (dom.reviewModalCancel) dom.reviewModalCancel.addEventListener('click', closeReviewModal);
    if (dom.reviewModalBackdrop) dom.reviewModalBackdrop.addEventListener('click', closeReviewModal);
    if (dom.reviewModalSubmit) dom.reviewModalSubmit.addEventListener('click', submitOrderReview);
    if (dom.reviewModalText) dom.reviewModalText.addEventListener('input', () => { dom.reviewModalError.textContent = ''; });

    // Product sheet
    dom.sheetBackdrop.addEventListener('click', closeProductSheet);
    dom.sheetClose.addEventListener('click', closeProductSheet);
    if (dom.reviewStarPicker) {
      dom.reviewStarPicker.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rate]');
        if (!btn) return;
        setReviewRating(Number(btn.dataset.rate || 0));
        if (dom.reviewError) dom.reviewError.textContent = '';
      });
    }
    if (dom.btnSubmitReview) dom.btnSubmitReview.addEventListener('click', submitReview);
    if (dom.reviewText) dom.reviewText.addEventListener('input', () => { if (dom.reviewError) dom.reviewError.textContent = ''; });
    bindSheetDrag(dom.productSheet, dom.productSheet.querySelector('.sheet-handle'), closeProductSheet);
    bindSheetDrag(dom.notifSheet, dom.notifHandle, () => closeSheet(dom.notifSheet));
    dom.sheetQtyDec.addEventListener('click', () => setSheetQty(selectedQty - 1));
    dom.sheetQtyInc.addEventListener('click', () => setSheetQty(selectedQty + 1));
    dom.sheetWish.addEventListener('click', () => {
      if (selectedProduct) toggleWishlist(selectedProduct.id);
    });

    dom.sheetAddCart.addEventListener('click', () => {
      if (!selectedProduct) return;
      addToCart(selectedProduct.id, selectedQty);
      closeProductSheet();
    });
    dom.sheetBuyNow.addEventListener('click', () => {
      if (!selectedProduct) return;
      buyNow(selectedProduct.id, selectedQty);
      closeProductSheet();
    });

    // Checkout
    dom.checkoutBackdrop.addEventListener('click', closeCheckout);
    dom.checkoutClose.addEventListener('click', closeCheckout);
    dom.btnPlaceOrder.addEventListener('click', placeOrder);
    [dom.chkName, dom.chkPhone, dom.chkAddress].forEach(inp => {
      inp.addEventListener('input', () => { dom.checkoutError.textContent = ''; });
    });

    // Success
    dom.btnSuccessOrders.addEventListener('click', () => {
      hideSuccess();
      showView('orders');
    });

    dom.btnSuccessHome.addEventListener('click', () => {
      hideSuccess();
      showView('home');
    });

    // Wishlist sheet
    if (dom.wishlistBackdrop) dom.wishlistBackdrop.addEventListener('click', () => closeSheet(dom.wishlistSheet));
    if (dom.wishlistClose) dom.wishlistClose.addEventListener('click', () => closeSheet(dom.wishlistSheet));

    // Confirm modal
    dom.confirmCancel.addEventListener('click', closeConfirm);
    dom.confirmModal.addEventListener('click', (e) => {
      if (e.target === dom.confirmModal) closeConfirm();
    });

    dom.confirmOk.addEventListener('click', () => {
      const action = pendingConfirmAction;
      closeConfirm();
      if (typeof action === 'function') action();
    });

    // Global escape
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (dom.reviewModal && !dom.reviewModal.classList.contains('hidden')) { closeReviewModal(); return; }
      if (!dom.confirmModal.classList.contains('hidden')) { closeConfirm(); return; }
      if (!dom.successOverlay.classList.contains('hidden')) { hideSuccess(); return; }
      if (dom.wishlistSheet && !dom.wishlistSheet.classList.contains('hidden')) { closeSheet(dom.wishlistSheet); return; }
      if (!dom.checkoutSheet.classList.contains('hidden')) { closeCheckout(); return; }
      if (!dom.productSheet.classList.contains('hidden')) { closeProductSheet(); return; }
    });
  }

  // -------------------- INIT --------------------
  function init() {
    bindEvents();
    const restored = restoreSession();
    if (!restored) {
      showAuthStep('email');
      // Prefill demo email hint lightly by not prefilling; demo button is prominent.
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
