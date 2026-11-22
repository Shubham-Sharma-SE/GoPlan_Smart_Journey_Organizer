/**
 * GoPlan – Smart Journey Organizer
 * Core Interactive Application Engine
 *
 * Implements:
 * - High-Contrast Button Interactions & Keyboard Accessibility
 * - Dynamic Dashboard with Real Dynamic Statistics
 * - Robust Add-to-Plan Workflows (zero-trip, single-trip, multi-trip, duplicate prevention)
 * - Complete User Authentication (Login, Signup, client SHA-256 password hashing, session management)
 * - Strict User Data Isolation (scoped localStorage keys per user)
 * - Interactive Trip Planner, Real-time Ticket Calculations, & Expense Analytics
 */

// ==========================================================================
// 1. APPLICATION STATE & USER SESSION
// ==========================================================================

const APP_STATE = {
  activeTab: 'dashboard',
  currentUser: null,       // Loaded from goplan_session
  activeTrips: [],         // Loaded scoped to active user
  activeActivities: [],    // User activity timeline
  favorites: [],           // Saved favorite destination IDs
  selectedPlannerSpots: [],
  plannerTravellers: [],
  calculatorVisitors: [
    { name: 'Master Aarav (Child)', dob: '2020-05-15', gender: 'Male' },
    { name: 'Ms. Ananya (Woman)', dob: '1998-08-20', gender: 'Female' },
    { name: 'Mr. Ramesh (Senior)', dob: '1961-04-10', gender: 'Male' },
    { name: 'Mr. Suresh (General)', dob: '1995-11-25', gender: 'Male' }
  ],
  tripToDeleteId: null
};

// ==========================================================================
// 2. CRYPTO & AUTHENTICATION HELPERS (SHA-256)
// ==========================================================================

/**
 * Standard Web Crypto API SHA-256 client-side password hashing
 */
async function hashPassword(plainText) {
  const encoder = new TextEncoder();
  const data = encoder.encode(plainText);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Initialize Default Users & Demo Account
 */
async function initUsersDatabase() {
  let users = JSON.parse(localStorage.getItem('goplan_users'));
  if (!users || !Array.isArray(users) || users.length === 0) {
    const defaultPasswordHash = await hashPassword('Password123');
    users = [
      {
        id: 'user_shubham',
        fullName: 'Shubham Sharma',
        email: 'shubham@goplan.com',
        passwordHash: defaultPasswordHash,
        createdAt: '2026-11-01'
      }
    ];
    localStorage.setItem('goplan_users', JSON.stringify(users));

    // Seed realistic sample trips for Shubham if not already present
    seedShubhamTrips();
  }
}

function seedShubhamTrips() {
  const shubhamTripsKey = 'goplan_trips_user_shubham';
  if (!localStorage.getItem(shubhamTripsKey)) {
    const sampleTrips = [
      {
        id: 101,
        userId: 'user_shubham',
        tripName: 'Golden Triangle Heritage Tour',
        startDate: '2026-12-05',
        returnDate: '2026-12-10',
        durationDays: 6,
        destinations: [INDIAN_DESTINATIONS[0], INDIAN_DESTINATIONS[2], INDIAN_DESTINATIONS[3]], // Taj Mahal, Hawa Mahal, Amer Fort
        travellers: [
          { name: 'Shubham Sharma', dob: '1999-07-14', gender: 'Male', category: 'General', ticketCost: 200.00 },
          { name: 'Priya Sharma', dob: '2001-08-22', gender: 'Female', category: 'Woman (50% Off)', ticketCost: 100.00 }
        ],
        expenses: {
          tickets: 300.00,
          stay: 12000.00,
          transport: 6500.00,
          food: 5500.00,
          total: 24300.00
        }
      },
      {
        id: 102,
        userId: 'user_shubham',
        tripName: 'Kerala Backwaters & Hill Tour',
        startDate: '2027-01-15',
        returnDate: '2027-01-20',
        durationDays: 6,
        destinations: [INDIAN_DESTINATIONS[8], INDIAN_DESTINATIONS[9]], // Kerala Backwaters, Munnar
        travellers: [
          { name: 'Shubham Sharma', dob: '1999-07-14', gender: 'Male', category: 'General', ticketCost: 180.00 },
          { name: 'Priya Sharma', dob: '2001-08-22', gender: 'Female', category: 'Woman (50% Off)', ticketCost: 90.00 }
        ],
        expenses: {
          tickets: 270.00,
          stay: 15000.00,
          transport: 7000.00,
          food: 6000.00,
          total: 28270.00
        }
      }
    ];
    localStorage.setItem(shubhamTripsKey, JSON.stringify(sampleTrips));

    // Seed Shubham Activity Log
    const sampleActivities = [
      { text: "Created trip 'Kerala Backwaters & Hill Tour'", time: 'Yesterday' },
      { text: 'Added Taj Mahal & Amer Fort to Golden Triangle Tour', time: '3 days ago' },
      { text: 'Calculated tourist discounts for 2 travellers', time: 'Last week' },
      { text: 'Welcome to GoPlan – Smart Journey Organizer', time: '10 days ago' }
    ];
    localStorage.setItem('goplan_activities_user_shubham', JSON.stringify(sampleActivities));
  }
}

/**
 * Load Active User Session
 */
function loadSession() {
  const session = JSON.parse(localStorage.getItem('goplan_session'));
  if (session && session.isLoggedIn) {
    APP_STATE.currentUser = session;
  } else {
    // Default to Shubham for initial college demonstration, or allow guest
    APP_STATE.currentUser = {
      id: 'user_shubham',
      fullName: 'Shubham Sharma',
      email: 'shubham@goplan.com',
      isLoggedIn: true
    };
    localStorage.setItem('goplan_session', JSON.stringify(APP_STATE.currentUser));
  }

  loadUserData();
}

/**
 * Loads User-Specific Trips & Activities (Strict Phase 6 Isolation)
 */
function loadUserData() {
  if (APP_STATE.currentUser && APP_STATE.currentUser.isLoggedIn) {
    const userTripsKey = `goplan_trips_${APP_STATE.currentUser.id}`;
    const userActivitiesKey = `goplan_activities_${APP_STATE.currentUser.id}`;
    const userFavoritesKey = `goplan_favorites_${APP_STATE.currentUser.id}`;

    APP_STATE.activeTrips = JSON.parse(localStorage.getItem(userTripsKey)) || [];
    APP_STATE.activeActivities = JSON.parse(localStorage.getItem(userActivitiesKey)) || [];
    APP_STATE.favorites = JSON.parse(localStorage.getItem(userFavoritesKey)) || [1, 6, 11]; // Sample favorites for demo
  } else {
    APP_STATE.activeTrips = [];
    APP_STATE.activeActivities = [];
    APP_STATE.favorites = JSON.parse(localStorage.getItem('goplan_favorites_guest')) || [1, 6];
  }
}

/**
 * Persist User Trips
 */
function saveUserTrips() {
  if (!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn) return;
  const userTripsKey = `goplan_trips_${APP_STATE.currentUser.id}`;
  localStorage.setItem(userTripsKey, JSON.stringify(APP_STATE.activeTrips));
}

/**
 * Log User Activity
 */
function logUserActivity(activityText) {
  if (!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn) return;
  const userActivitiesKey = `goplan_activities_${APP_STATE.currentUser.id}`;
  const newActivity = {
    text: activityText,
    time: 'Just now'
  };
  APP_STATE.activeActivities.unshift(newActivity);
  if (APP_STATE.activeActivities.length > 8) {
    APP_STATE.activeActivities.pop();
  }
  localStorage.setItem(userActivitiesKey, JSON.stringify(APP_STATE.activeActivities));
}

// ==========================================================================
// 2.5 INTERACTIVE ENGINE HELPERS (FAVORITES, ANIMATIONS, KEYBOARD SHORTCUTS)
// ==========================================================================

/**
 * Toggle destination bookmark/favorite
 */
function toggleFavorite(destId, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const userId = APP_STATE.currentUser ? APP_STATE.currentUser.id : 'guest';
  const userFavoritesKey = `goplan_favorites_${userId}`;
  const idx = APP_STATE.favorites.indexOf(destId);
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  const name = dest ? dest.name : 'Destination';

  if (idx >= 0) {
    APP_STATE.favorites.splice(idx, 1);
    showToast(`Removed "${name}" from saved places`, 'info');
  } else {
    APP_STATE.favorites.push(destId);
    showToast(`Saved "${name}" to your favorites!`, 'success');
  }
  localStorage.setItem(userFavoritesKey, JSON.stringify(APP_STATE.favorites));

  // Re-render relevant grids
  updateExploreCategoryPills();
  filterAndRenderDestinations();
  renderDashboardFeatured();
  renderDashboardStats();
}

/**
 * Copy destination details to clipboard
 */
function copyDestinationInfo(destId) {
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;
  const text = `${dest.name} (${dest.city}, ${dest.state}) - Category: ${dest.category}, Ticket: ₹${dest.ticketPrice.toFixed(2)}, Best Season: ${dest.bestSeason}.\n${dest.description}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`Copied details for ${dest.name}!`, 'success');
    }).catch(() => {
      showToast(`Selected destination: ${dest.name}`, 'info');
    });
  } else {
    showToast(`Selected destination: ${dest.name}`, 'info');
  }
}

/**
 * Highlight matched search query in text
 */
function highlightText(text, query) {
  if (!query || !query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return text.replace(regex, '<mark class="search-highlight">$1</mark>');
}

/**
 * Animated number rolling effect for dynamic stats
 */
function animateCounter(el, target, prefix = '', suffix = '') {
  if (!el) return;
  const start = 0;
  const duration = 650;
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (target - start) * ease);
    el.textContent = `${prefix}${current.toLocaleString('en-IN')}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = `${prefix}${target.toLocaleString('en-IN')}${suffix}`;
    }
  }
  requestAnimationFrame(update);
}

/**
 * Apply 3D perspective tilt on destination card hover
 */
function applyCardTiltEffect(card) {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const tiltX = (y / rect.height) * -8;
    const tiltY = (x / rect.width) * 8;
    card.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
}

// ==========================================================================
// 3. INITIALIZATION & DOM READY HOOK
// ==========================================================================

document.addEventListener('DOMContentLoaded', async () => {
  await initUsersDatabase();
  loadSession();
  initNavigation();
  initDashboardSection();
  initExploreSection();
  initCalculatorSection();
  initPlannerSection();
  initMyTripsSection();
  updateUserSessionUI();
});

// ==========================================================================
// 4. NAVIGATION & TAB SWITCHING
// ==========================================================================

function initNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      switchTab(targetTab);
    });
  });

  // Global click listener to close user dropdown when clicking outside
  document.addEventListener('click', (e) => {
    const wrap = document.getElementById('user-menu-wrap');
    const menu = document.getElementById('user-dropdown-menu');
    if (wrap && menu && !wrap.contains(e.target)) {
      menu.classList.remove('show');
    }
  });

  // Modal backdrop click to close
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });
  });

  // Interactive Keyboard Navigation Shortcuts
  document.addEventListener('keydown', (e) => {
    const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

    // Escape closes all open modals
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
      const menu = document.getElementById('user-dropdown-menu');
      if (menu) menu.classList.remove('show');
      return;
    }

    // Ctrl+K or '/' focuses the destination search bar
    if ((e.key === '/' && !isInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      switchTab('explore');
      const searchBox = document.getElementById('search-input');
      if (searchBox) {
        searchBox.focus();
        searchBox.select();
      }
      return;
    }

    // Numeric keys 1-5 switch tabs when not typing
    if (!isInput && !e.ctrlKey && !e.altKey && !e.metaKey) {
      const tabMap = { '1': 'dashboard', '2': 'explore', '3': 'planner', '4': 'trips', '5': 'calculator' };
      if (tabMap[e.key]) {
        switchTab(tabMap[e.key]);
      }
    }
  });

  // Scroll listener for floating Back-to-Top button
  window.addEventListener('scroll', () => {
    const topBtn = document.getElementById('back-to-top-btn');
    if (topBtn) {
      if (window.scrollY > 280) {
        topBtn.classList.add('visible');
      } else {
        topBtn.classList.remove('visible');
      }
    }
  });
}

function switchTab(tabId) {
  APP_STATE.activeTab = tabId;

  // Update nav buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Show target section, hide others
  document.querySelectorAll('.tab-section').forEach(sec => {
    if (sec.id === `section-${tabId}`) {
      sec.style.display = 'block';
    } else {
      sec.style.display = 'none';
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Refresh tab content as needed
  if (tabId === 'dashboard') {
    renderDashboardStats();
    renderDashboardFeatured();
    renderDashboardUpcomingWidget();
    renderDashboardActivity();
  } else if (tabId === 'trips') {
    renderMyTrips();
  } else if (tabId === 'planner') {
    renderPlannerDestinations();
    renderPlannerTravellers();
    updatePlannerCalculations();
  } else if (tabId === 'explore') {
    filterAndRenderDestinations();
  }
}

// ==========================================================================
// 5. USER SESSION & AUTHENTICATION UI
// ==========================================================================

function updateUserSessionUI() {
  const userMenuWrap = document.getElementById('user-menu-wrap');
  const guestBtn = document.getElementById('guest-signin-btn');
  const displayName = document.getElementById('user-display-name');
  const avatarInitials = document.getElementById('user-avatar-initials');
  const dropdownName = document.getElementById('dropdown-user-name');
  const dropdownEmail = document.getElementById('dropdown-user-email');
  const welcomeHeading = document.getElementById('dashboard-welcome-heading');

  if (APP_STATE.currentUser && APP_STATE.currentUser.isLoggedIn) {
    if (userMenuWrap) userMenuWrap.style.display = 'block';
    if (guestBtn) guestBtn.style.display = 'none';

    const firstName = APP_STATE.currentUser.fullName.split(' ')[0] || 'User';
    const initial = firstName.charAt(0).toUpperCase();

    if (displayName) displayName.textContent = firstName;
    if (avatarInitials) avatarInitials.textContent = initial;
    if (dropdownName) dropdownName.textContent = APP_STATE.currentUser.fullName;
    if (dropdownEmail) dropdownEmail.textContent = APP_STATE.currentUser.email;

    if (welcomeHeading) {
      welcomeHeading.textContent = `Welcome back, ${firstName}!`;
    }
  } else {
    if (userMenuWrap) userMenuWrap.style.display = 'none';
    if (guestBtn) guestBtn.style.display = 'inline-flex';

    if (welcomeHeading) {
      welcomeHeading.textContent = `Welcome to GoPlan!`;
    }
  }

  // Refresh dynamic dashboard statistics
  renderDashboardStats();
  renderDashboardUpcomingWidget();
  renderDashboardActivity();
}

function toggleUserDropdown() {
  const menu = document.getElementById('user-dropdown-menu');
  if (menu) menu.classList.toggle('show');
}

function closeUserDropdown() {
  const menu = document.getElementById('user-dropdown-menu');
  if (menu) menu.classList.remove('show');
}

function openAuthModal(defaultTab = 'login') {
  closeUserDropdown();
  switchAuthTab(defaultTab);
  clearAuthAlerts();
  openModal('auth-modal');
}

function switchAuthTab(tab) {
  const loginBtn = document.getElementById('auth-tab-login');
  const signupBtn = document.getElementById('auth-tab-signup');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const title = document.getElementById('auth-modal-title');

  clearAuthAlerts();

  if (tab === 'login') {
    loginBtn.classList.add('active');
    signupBtn.classList.remove('active');
    loginForm.style.display = 'block';
    signupForm.style.display = 'none';
    if (title) title.textContent = 'Sign In to GoPlan';
  } else {
    signupBtn.classList.add('active');
    loginBtn.classList.remove('active');
    signupForm.style.display = 'block';
    loginForm.style.display = 'none';
    if (title) title.textContent = 'Create a GoPlan Account';
  }
}

function clearAuthAlerts() {
  const errBox = document.getElementById('auth-error-box');
  const succBox = document.getElementById('auth-success-box');
  if (errBox) {
    errBox.textContent = '';
    errBox.style.display = 'none';
  }
  if (succBox) {
    succBox.textContent = '';
    succBox.style.display = 'none';
  }
}

function showAuthError(msg) {
  const errBox = document.getElementById('auth-error-box');
  if (errBox) {
    errBox.textContent = msg;
    errBox.style.display = 'block';
  }
}

function showAuthSuccess(msg) {
  const succBox = document.getElementById('auth-success-box');
  if (succBox) {
    succBox.textContent = msg;
    succBox.style.display = 'block';
  }
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (input) {
    input.type = input.type === 'password' ? 'text' : 'password';
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  clearAuthAlerts();

  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    showAuthError('Please fill in both email and password.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('goplan_users')) || [];
  const passwordHash = await hashPassword(password);
  const matchedUser = users.find(u => u.email.toLowerCase() === email && u.passwordHash === passwordHash);

  if (!matchedUser) {
    showAuthError('Invalid email or password. Please check your credentials.');
    return;
  }

  // Set active session
  APP_STATE.currentUser = {
    id: matchedUser.id,
    fullName: matchedUser.fullName,
    email: matchedUser.email,
    isLoggedIn: true
  };
  localStorage.setItem('goplan_session', JSON.stringify(APP_STATE.currentUser));

  loadUserData();
  updateUserSessionUI();
  closeModal('auth-modal');
  showToast(`Welcome back, ${matchedUser.fullName}!`, 'success');
}

async function handleSignupSubmit(event) {
  event.preventDefault();
  clearAuthAlerts();

  const fullName = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim().toLowerCase();
  const password = document.getElementById('signup-password').value;
  const confirmPassword = document.getElementById('signup-confirm-password').value;

  if (fullName.length < 2) {
    showAuthError('Please enter your full name.');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showAuthError('Please enter a valid email address.');
    return;
  }

  if (password.length < 6) {
    showAuthError('Password must be at least 6 characters long.');
    return;
  }

  if (password !== confirmPassword) {
    showAuthError('Passwords do not match.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('goplan_users')) || [];
  if (users.some(u => u.email.toLowerCase() === email)) {
    showAuthError('An account with this email already exists.');
    return;
  }

  const passwordHash = await hashPassword(password);
  const newUserId = `user_${Date.now()}`;
  const newUser = {
    id: newUserId,
    fullName,
    email,
    passwordHash,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem('goplan_users', JSON.stringify(users));

  // Initialize isolated storage for new user
  localStorage.setItem(`goplan_trips_${newUserId}`, JSON.stringify([]));
  localStorage.setItem(`goplan_activities_${newUserId}`, JSON.stringify([
    { text: 'Account registered successfully', time: 'Just now' }
  ]));

  // Log in immediately
  APP_STATE.currentUser = {
    id: newUserId,
    fullName,
    email,
    isLoggedIn: true
  };
  localStorage.setItem('goplan_session', JSON.stringify(APP_STATE.currentUser));

  loadUserData();
  updateUserSessionUI();
  closeModal('auth-modal');
  showToast(`Account created successfully! Welcome, ${fullName}!`, 'success');
}

function demoLoginShubham() {
  document.getElementById('login-email').value = 'shubham@goplan.com';
  document.getElementById('login-password').value = 'Password123';
  handleLoginSubmit(new Event('submit'));
}

function handleLogout() {
  closeUserDropdown();
  APP_STATE.currentUser = {
    id: 'guest',
    fullName: 'Guest Traveller',
    email: '',
    isLoggedIn: false
  };
  localStorage.removeItem('goplan_session');
  loadUserData();
  updateUserSessionUI();
  switchTab('dashboard');
  showToast('You have signed out successfully.', 'info');
}

// ==========================================================================
// 6. DASHBOARD SECTION (PHASE 3 IMPLEMENTATION)
// ==========================================================================

function initDashboardSection() {
  // Populate Quick Planner Destination select dropdown
  const qpDestSelect = document.getElementById('qp-destination-select');
  if (qpDestSelect) {
    qpDestSelect.innerHTML = '';
    INDIAN_DESTINATIONS.forEach(dest => {
      const opt = document.createElement('option');
      opt.value = dest.id;
      opt.textContent = `${dest.name} (${dest.city}, ${dest.state})`;
      qpDestSelect.appendChild(opt);
    });
  }

  // Set default dates for Quick Planner (7 days from now to 12 days from now)
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 5);

  const startInput = document.getElementById('qp-start-date');
  const returnInput = document.getElementById('qp-return-date');
  if (startInput) startInput.value = start.toISOString().split('T')[0];
  if (returnInput) returnInput.value = end.toISOString().split('T')[0];

  renderDashboardStats();
  renderDashboardFeatured();
  renderDashboardUpcomingWidget();
  renderDashboardActivity();
}

/**
 * Calculates dynamic statistics based on the active user's actual saved trips
 */
function renderDashboardStats() {
  const trips = APP_STATE.activeTrips;
  const totalTripsEl = document.getElementById('stat-total-trips');
  const totalPlacesEl = document.getElementById('stat-total-places');
  const upcomingTripsEl = document.getElementById('stat-upcoming-trips');
  const totalBudgetEl = document.getElementById('stat-total-budget');
  const totalTripsHintEl = document.getElementById('stat-total-trips-hint');

  // Dynamic time-of-day greeting
  const welcomeHeading = document.getElementById('dashboard-welcome-heading');
  if (welcomeHeading) {
    const hour = new Date().getHours();
    let greeting = 'Good morning';
    if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
    else if (hour >= 17) greeting = 'Good evening';
    const userName = (APP_STATE.currentUser && APP_STATE.currentUser.fullName) ? APP_STATE.currentUser.fullName.split(' ')[0] : 'Traveler';
    welcomeHeading.textContent = `${greeting}, ${userName}!`;
  }

  if (!totalTripsEl) return;

  if (!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn || trips.length === 0) {
    totalTripsEl.textContent = '0';
    totalPlacesEl.textContent = '0';
    upcomingTripsEl.textContent = '0';
    totalBudgetEl.textContent = '₹ 0.00';
    if (totalTripsHintEl) totalTripsHintEl.textContent = 'Plan your first journey';
    return;
  }

  // 1. Total trips count
  animateCounter(totalTripsEl, trips.length);
  if (totalTripsHintEl) totalTripsHintEl.textContent = 'Active and planned';

  // 2. Unique saved destinations across all trips
  const uniquePlaceIds = new Set();
  trips.forEach(trip => {
    if (Array.isArray(trip.destinations)) {
      trip.destinations.forEach(d => uniquePlaceIds.add(d.id));
    }
  });
  animateCounter(totalPlacesEl, uniquePlaceIds.size);

  // 3. Upcoming trips (returnDate >= today)
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingCount = trips.filter(t => t.returnDate >= todayStr).length;
  animateCounter(upcomingTripsEl, upcomingCount);

  // 4. Total planned budget sum
  const totalBudgetSum = trips.reduce((acc, t) => acc + (t.expenses ? t.expenses.total : 0), 0);
  animateCounter(totalBudgetEl, Math.round(totalBudgetSum), '₹ ');
}

/**
 * Renders Top Curated Featured Destinations on Dashboard
 */
function renderDashboardFeatured() {
  const container = document.getElementById('dashboard-destinations-grid');
  if (!container) return;
  container.innerHTML = '';

  // Feature top 6 rated destinations
  const topSix = [...INDIAN_DESTINATIONS]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6);

  topSix.forEach(dest => {
    const isFav = APP_STATE.favorites.includes(dest.id);
    const card = document.createElement('div');
    card.className = 'dest-card';
    card.innerHTML = `
      <div class="dest-image-wrap">
        <img class="dest-image" src="${dest.image}" alt="${dest.name}" loading="lazy"
             onerror="this.onerror=null; this.style.opacity='0.85';" />
        <span class="dest-badge">${dest.category}</span>
        <span class="dest-price-badge">₹ ${dest.ticketPrice.toFixed(0)}</span>
        <span class="dest-rating-badge">★ ${dest.rating}</span>
        <button class="dest-favorite-btn ${isFav ? 'favorited' : ''}" 
                onclick="toggleFavorite(${dest.id}, event)" 
                title="${isFav ? 'Remove from saved' : 'Save to favorites'}">
          ${isFav ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="dest-body">
        <div class="dest-location">${dest.city}, ${dest.state}</div>
        <h3 class="dest-title">${dest.name}</h3>
        <p class="dest-desc">${dest.description}</p>
        <div class="dest-meta">
          <span>Est. Duration: <strong>${dest.visitingDuration}</strong></span>
          <span>Best: <strong>${dest.bestSeason}</strong></span>
        </div>
        <div class="dest-actions">
          <button class="btn btn-outline btn-sm" onclick="openDestinationModal(${dest.id})">Details</button>
          <button class="btn btn-primary btn-sm" onclick="handleAddToPlan(${dest.id})">+ Add to Plan</button>
        </div>
      </div>
    `;
    applyCardTiltEffect(card);
    container.appendChild(card);
  });
}

/**
 * Renders Upcoming Trip mini-widget on Dashboard
 */
function renderDashboardUpcomingWidget() {
  const container = document.getElementById('dashboard-upcoming-widget');
  if (!container) return;

  const trips = APP_STATE.activeTrips;
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingTrip = trips.find(t => t.returnDate >= todayStr) || trips[0];

  if (!upcomingTrip) {
    container.innerHTML = `
      <div style="text-align:center; padding:16px 8px;">
        <p style="font-size:13px; color:#64748b; margin-bottom:12px;">No upcoming trips scheduled yet.</p>
        <button class="btn btn-accent btn-sm" onclick="switchTab('planner')">+ Plan Your First Trip</button>
      </div>
    `;
    return;
  }

  const status = getTripStatus(upcomingTrip.startDate, upcomingTrip.returnDate);

  container.innerHTML = `
    <div style="border:1px solid #e2e8f0; border-radius:10px; padding:14px; background:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <h5 style="font-size:15px; font-weight:800; color:#0f172a;">${upcomingTrip.tripName}</h5>
        <span class="trip-status-badge ${status.className}">${status.label}</span>
      </div>
      <p style="font-size:12px; color:#64748b; margin-bottom:8px;">
        ${upcomingTrip.startDate} &bull; ${upcomingTrip.durationDays} Days &bull; ${upcomingTrip.destinations.length} Places
      </p>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; border-top:1px solid #e2e8f0; padding-top:10px;">
        <span style="font-size:14px; font-weight:800; color:#0f766e;">
          ₹ ${upcomingTrip.expenses.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
        <button class="btn btn-outline btn-sm" onclick="viewTripSummary(${upcomingTrip.id})">View Voucher</button>
      </div>
    </div>
  `;
}

/**
 * Renders Recent Activity timeline on Dashboard
 */
function renderDashboardActivity() {
  const container = document.getElementById('dashboard-activity-list');
  if (!container) return;

  const activities = APP_STATE.activeActivities;
  if (!activities || activities.length === 0) {
    container.innerHTML = `
      <p style="font-size:13px; color:#94a3b8; text-align:center; padding:12px 0;">
        No recent activities recorded yet.
      </p>
    `;
    return;
  }

  container.innerHTML = activities.slice(0, 5).map(act => `
    <div class="activity-item">
      <div class="activity-dot"></div>
      <div>
        <div class="activity-text">${act.text}</div>
        <div class="activity-time">${act.time}</div>
      </div>
    </div>
  `).join('');
}

/**
 * Handle Quick Journey Planner Form Submit
 */
function handleQuickPlanSubmit(event) {
  event.preventDefault();

  if (!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn) {
    showToast('Please sign in to plan and save your journey.', 'error');
    openAuthModal('login');
    return;
  }

  const tripName = document.getElementById('qp-trip-name').value.trim();
  const destId = parseInt(document.getElementById('qp-destination-select').value);
  const startDate = document.getElementById('qp-start-date').value;
  const returnDate = document.getElementById('qp-return-date').value;
  const estimatedBudget = parseFloat(document.getElementById('qp-budget').value) || 25000;

  if (new Date(returnDate) < new Date(startDate)) {
    showToast('Return date cannot be earlier than start date.', 'error');
    return;
  }

  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;

  // Pre-load into full Trip Planner tab
  document.getElementById('planner-trip-name').value = tripName;
  document.getElementById('planner-start-date').value = startDate;
  document.getElementById('planner-return-date').value = returnDate;

  // Add this destination to draft planner
  APP_STATE.selectedPlannerSpots = [dest];

  // Distribute estimated budget
  const stay = Math.round(estimatedBudget * 0.5);
  const travel = Math.round(estimatedBudget * 0.3);
  const food = Math.round(estimatedBudget * 0.2);

  document.getElementById('planner-stay-input').value = stay;
  document.getElementById('planner-travel-input').value = travel;
  document.getElementById('planner-food-input').value = food;

  switchTab('planner');
  showToast(`Draft itinerary created for ${dest.name}! Add travellers or customize budget.`, 'success');
}

// ==========================================================================
// 7. EXPLORE DESTINATIONS SECTION & ADVANCED FILTERS
// ==========================================================================

function updateExploreCategoryPills() {
  const pillsContainer = document.getElementById('category-pills');
  if (!pillsContainer) return;
  const currentActive = pillsContainer.querySelector('.pill-btn.active');
  const activeCat = currentActive ? currentActive.getAttribute('data-cat') : 'All';

  const favCount = APP_STATE.favorites.length;
  let html = `
    <button class="pill-btn ${activeCat === 'All' ? 'active' : ''}" data-cat="All">All Categories</button>
    <button class="pill-btn ${activeCat === 'Saved' ? 'active' : ''}" data-cat="Saved">
      ❤️ Saved (${favCount})
    </button>
  `;

  getAllCategories().forEach(cat => {
    html += `<button class="pill-btn ${activeCat === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>`;
  });
  pillsContainer.innerHTML = html;
}

function initExploreSection() {
  // Populate State Select
  const stateSelect = document.getElementById('filter-state');
  if (stateSelect) {
    stateSelect.innerHTML = '<option value="All">All States</option>';
    getAllStates().forEach(st => {
      const opt = document.createElement('option');
      opt.value = st;
      opt.textContent = st;
      stateSelect.appendChild(opt);
    });
  }

  // Populate Category Pills
  updateExploreCategoryPills();

  // Event Listeners for Filters
  document.getElementById('search-input').addEventListener('input', filterAndRenderDestinations);
  document.getElementById('filter-state').addEventListener('change', filterAndRenderDestinations);
  document.getElementById('filter-rating').addEventListener('change', filterAndRenderDestinations);
  document.getElementById('sort-select').addEventListener('change', filterAndRenderDestinations);

  const pillsContainer = document.getElementById('category-pills');
  pillsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (btn) {
      pillsContainer.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterAndRenderDestinations();
    }
  });

  filterAndRenderDestinations();
}

function filterAndRenderDestinations() {
  const searchInput = document.getElementById('search-input');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const selectedState = document.getElementById('filter-state').value;
  const minRating = parseFloat(document.getElementById('filter-rating').value) || 0;
  const activePill = document.querySelector('#category-pills .pill-btn.active');
  const selectedCat = activePill ? activePill.getAttribute('data-cat') : 'All';
  const sortOption = document.getElementById('sort-select').value;

  let results = INDIAN_DESTINATIONS.filter(dest => {
    const matchQuery = !query || 
      dest.name.toLowerCase().includes(query) ||
      dest.city.toLowerCase().includes(query) ||
      dest.state.toLowerCase().includes(query) ||
      dest.category.toLowerCase().includes(query);

    const matchState = (selectedState === 'All' || dest.state === selectedState);
    let matchCat = true;
    if (selectedCat === 'Saved') {
      matchCat = APP_STATE.favorites.includes(dest.id);
    } else if (selectedCat !== 'All') {
      matchCat = (dest.category === selectedCat);
    }
    const matchRating = (dest.rating >= minRating);

    return matchQuery && matchState && matchCat && matchRating;
  });

  // Sorting
  if (sortOption === 'rating-high') {
    results.sort((a, b) => b.rating - a.rating);
  } else if (sortOption === 'price-low') {
    results.sort((a, b) => a.ticketPrice - b.ticketPrice);
  } else if (sortOption === 'price-high') {
    results.sort((a, b) => b.ticketPrice - a.ticketPrice);
  } else if (sortOption === 'name-asc') {
    results.sort((a, b) => a.name.localeCompare(b.name));
  }

  // Render Grid
  const grid = document.getElementById('destinations-grid');
  grid.innerHTML = '';

  const label = document.getElementById('dest-count-label');
  if (label) {
    label.textContent = `Showing ${results.length} tourist destination${results.length !== 1 ? 's' : ''}${query ? ` matching "${query}"` : ''}`;
  }

  if (results.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; background:#fff; border-radius:12px; border:1px solid #e2e8f0;">
        <h3 style="color:#0f172a; margin-bottom:8px;">No Destinations Found</h3>
        <p style="color:#64748b; margin-bottom:16px;">Try adjusting your keyword or clearing filters.</p>
        <button class="btn btn-outline btn-sm" onclick="document.getElementById('search-input').value=''; document.getElementById('filter-state').value='All'; document.getElementById('filter-rating').value='0'; updateExploreCategoryPills(); filterAndRenderDestinations();">
          Reset All Filters
        </button>
      </div>`;
    return;
  }

  results.forEach(dest => {
    const isFav = APP_STATE.favorites.includes(dest.id);
    const highlightedTitle = highlightText(dest.name, query);
    const highlightedDesc = highlightText(dest.description, query);
    const highlightedCity = highlightText(dest.city, query);
    const highlightedState = highlightText(dest.state, query);

    const card = document.createElement('div');
    card.className = 'dest-card';
    card.innerHTML = `
      <div class="dest-image-wrap">
        <img class="dest-image" src="${dest.image}" alt="${dest.name}" loading="lazy" 
             onerror="this.onerror=null; this.style.opacity='0.85';" />
        <span class="dest-badge">${dest.category}</span>
        <span class="dest-price-badge">₹ ${dest.ticketPrice.toFixed(0)}</span>
        <span class="dest-rating-badge">★ ${dest.rating} (${dest.reviewsCount})</span>
        <button class="dest-favorite-btn ${isFav ? 'favorited' : ''}" 
                onclick="toggleFavorite(${dest.id}, event)" 
                title="${isFav ? 'Remove from saved' : 'Save to favorites'}">
          ${isFav ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="dest-body">
        <div class="dest-location">${highlightedCity}, ${highlightedState}</div>
        <h3 class="dest-title">${highlightedTitle}</h3>
        <p class="dest-desc">${highlightedDesc}</p>
        <div class="dest-meta">
          <span>Est. Duration: <strong>${dest.visitingDuration}</strong></span>
          <span>Best: <strong>${dest.bestSeason}</strong></span>
        </div>
        <div class="dest-actions">
          <button class="btn btn-outline btn-sm" onclick="openDestinationModal(${dest.id})">Details</button>
          <button class="btn btn-primary btn-sm" onclick="handleAddToPlan(${dest.id})">+ Add to Plan</button>
        </div>
      </div>
    `;
    applyCardTiltEffect(card);
    grid.appendChild(card);
  });
}

function openDestinationModal(destId) {
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;

  const isFav = APP_STATE.favorites.includes(dest.id);
  const modalBody = document.getElementById('dest-modal-content');
  modalBody.innerHTML = `
    <div style="margin-bottom:16px; border-radius:10px; overflow:hidden; max-height:240px; position:relative;">
      <img src="${dest.image}" alt="${dest.name}" style="width:100%; height:240px; object-fit:cover;" 
           onerror="this.onerror=null; this.style.opacity='0.85';" />
      <button class="dest-favorite-btn ${isFav ? 'favorited' : ''}" 
              style="bottom:12px; right:12px;"
              onclick="toggleFavorite(${dest.id}, event); openDestinationModal(${dest.id});" 
              title="${isFav ? 'Remove favorite' : 'Save favorite'}">
        ${isFav ? '❤️' : '🤍'}
      </button>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
      <span class="dest-badge" style="position:static; display:inline-block;">${dest.category}</span>
      <span style="font-size:20px; font-weight:800; color:#0f766e;">₹ ${dest.ticketPrice.toFixed(2)}</span>
    </div>
    <h2 style="font-size:22px; font-weight:800; color:#0f172a; margin-bottom:6px;">${dest.name}</h2>
    <p style="font-size:13px; color:#64748b; font-weight:700; text-transform:uppercase; margin-bottom:14px;">
      ${dest.city}, ${dest.state} &bull; Rating: ★ ${dest.rating} &bull; Duration: ${dest.visitingDuration} &bull; Best: ${dest.bestSeason}
    </p>
    <p style="font-size:14px; line-height:1.6; color:#334155; margin-bottom:20px;">
      ${dest.description}
    </p>
    <div style="display:flex; gap:10px; margin-bottom:16px;">
      <button class="btn btn-outline btn-sm" onclick="copyDestinationInfo(${dest.id})">
        📋 Copy &amp; Share Details
      </button>
      <button class="btn btn-outline btn-sm" onclick="toggleFavorite(${dest.id}, event); openDestinationModal(${dest.id});">
        ${isFav ? '❤️ Saved in Favorites' : '🤍 Add to Favorites'}
      </button>
    </div>
    <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:12px 16px; font-size:12px; color:#166534;">
      <strong>Project Discount Rules:</strong> Free entry for children under 8 years. 50% discount for women and seniors strictly above 60.
    </div>
  `;

  document.getElementById('dest-modal-plan-btn').onclick = () => {
    closeModal('dest-modal');
    handleAddToPlan(dest.id);
  };

  openModal('dest-modal');
}

// ==========================================================================
// 8. ROBUST ADD-TO-PLAN WORKFLOW (PHASE 4 IMPLEMENTATION)
// ==========================================================================

/**
 * Core handler when "+ Add to Plan" is clicked on any destination card
 */
function handleAddToPlan(destId) {
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;

  // 1. Authentication Check
  if (!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn) {
    showToast('Please sign in to add destinations to your travel plan.', 'error');
    openAuthModal('login');
    return;
  }

  const trips = APP_STATE.activeTrips;
  const modalTitle = document.getElementById('add-modal-title');
  const modalBody = document.getElementById('add-modal-body');
  const modalFooter = document.getElementById('add-modal-footer');

  // CASE A: User has NO trips yet -> Prompt to create first trip
  if (trips.length === 0) {
    modalTitle.textContent = `Start Your First Trip with ${dest.name}`;
    modalBody.innerHTML = `
      <div style="text-align:center; margin-bottom:16px;">
        <img src="${dest.image}" style="width:100%; height:160px; object-fit:cover; border-radius:8px; margin-bottom:12px;" />
        <h4 style="font-size:16px; font-weight:800; color:#0f172a;">${dest.name} (${dest.city}, ${dest.state})</h4>
        <p style="font-size:13px; color:#64748b; margin-top:4px;">
          You don't have any active itineraries yet. Create your first journey to include this destination!
        </p>
      </div>

      <div class="form-group">
        <label class="form-label" for="add-new-trip-name">Trip Name:</label>
        <input type="text" id="add-new-trip-name" class="form-control" value="${dest.city} Discovery Tour" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="add-new-trip-start">Start Date:</label>
          <input type="date" id="add-new-trip-start" class="form-control" />
        </div>
        <div class="form-group">
          <label class="form-label" for="add-new-trip-return">Return Date:</label>
          <input type="date" id="add-new-trip-return" class="form-control" />
        </div>
      </div>
    `;

    // Set default dates
    const s = new Date();
    s.setDate(s.getDate() + 7);
    const r = new Date(s);
    r.setDate(r.getDate() + 4);
    setTimeout(() => {
      document.getElementById('add-new-trip-start').value = s.toISOString().split('T')[0];
      document.getElementById('add-new-trip-return').value = r.toISOString().split('T')[0];
    }, 0);

    modalFooter.innerHTML = `
      <button class="btn btn-outline" onclick="closeModal('add-to-trip-modal')">Cancel</button>
      <button class="btn btn-primary" onclick="executeCreateTripWithDestination(${dest.id})">
        Create Trip &amp; Add Destination
      </button>
    `;

    openModal('add-to-trip-modal');
    return;
  }

  // CASE B: User has EXACTLY ONE trip
  if (trips.length === 1) {
    const singleTrip = trips[0];
    const isDuplicate = singleTrip.destinations.some(d => d.id === dest.id);

    modalTitle.textContent = `Add to "${singleTrip.tripName}"`;
    modalBody.innerHTML = `
      <div style="display:flex; gap:16px; align-items:center; margin-bottom:16px;">
        <img src="${dest.image}" style="width:100px; height:80px; object-fit:cover; border-radius:8px;" />
        <div>
          <h4 style="font-size:16px; font-weight:800; color:#0f172a;">${dest.name}</h4>
          <p style="font-size:13px; color:#64748b;">${dest.city}, ${dest.state} &bull; ₹ ${dest.ticketPrice.toFixed(2)}</p>
          <p style="font-size:12px; color:#0f766e; font-weight:700; margin-top:4px;">${dest.category}</p>
        </div>
      </div>

      ${isDuplicate ? `
        <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:8px; padding:12px; color:#991b1b; font-size:13px; margin-bottom:16px;">
          <strong>Notice:</strong> ${dest.name} is already part of "${singleTrip.tripName}".
        </div>
      ` : `
        <p style="font-size:14px; color:#334155; line-height:1.5;">
          Would you like to add <strong>${dest.name}</strong> to your current itinerary: <strong>"${singleTrip.tripName}"</strong>?
        </p>
      `}
    `;

    modalFooter.innerHTML = `
      <button class="btn btn-outline" onclick="closeModal('add-to-trip-modal')">Cancel</button>
      ${!isDuplicate ? `
        <button class="btn btn-primary" onclick="executeAddDestinationToTrip(${singleTrip.id}, ${dest.id})">
          + Add to ${singleTrip.tripName}
        </button>
      ` : ''}
      <button class="btn btn-secondary" onclick="openCreateTripPromptForDestination(${dest.id})">
        Create New Trip Instead
      </button>
    `;

    openModal('add-to-trip-modal');
    return;
  }

  // CASE C: User has MULTIPLE trips -> Display trip selector
  modalTitle.textContent = `Select Trip for ${dest.name}`;
  modalBody.innerHTML = `
    <div style="display:flex; gap:14px; align-items:center; margin-bottom:16px; background:#f8fafc; padding:12px; border-radius:8px;">
      <img src="${dest.image}" style="width:70px; height:60px; object-fit:cover; border-radius:6px;" />
      <div>
        <h4 style="font-size:15px; font-weight:800; color:#0f172a;">${dest.name}</h4>
        <p style="font-size:12px; color:#64748b;">${dest.city}, ${dest.state} &bull; Entry: ₹ ${dest.ticketPrice.toFixed(2)}</p>
      </div>
    </div>

    <label class="form-label" style="margin-bottom:8px;">Choose an itinerary to add this place to:</label>
    <div style="display:flex; flex-direction:column; gap:10px; max-height:220px; overflow-y:auto; margin-bottom:16px;">
      ${trips.map((t, idx) => {
        const isDuplicate = t.destinations.some(d => d.id === dest.id);
        return `
          <label style="display:flex; align-items:center; justify-content:space-between; padding:12px; border:1.5px solid ${idx === 0 && !isDuplicate ? 'var(--primary-green)' : '#e2e8f0'}; border-radius:8px; cursor:${isDuplicate ? 'not-allowed' : 'pointer'}; background:${isDuplicate ? '#f8fafc' : '#ffffff'}; opacity:${isDuplicate ? 0.7 : 1};">
            <div style="display:flex; align-items:center; gap:10px;">
              <input type="radio" name="target-trip-radio" value="${t.id}" ${idx === 0 && !isDuplicate ? 'checked' : ''} ${isDuplicate ? 'disabled' : ''} />
              <div>
                <strong style="font-size:14px; color:#0f172a;">${t.tripName}</strong>
                <div style="font-size:12px; color:#64748b;">${t.startDate} &bull; ${t.destinations.length} places &bull; ${t.travellers.length} travellers</div>
              </div>
            </div>
            ${isDuplicate ? `<span style="font-size:11px; font-weight:700; color:#ef4444; background:#fee2e2; padding:2px 8px; border-radius:999px;">Already Added</span>` : ''}
          </label>
        `;
      }).join('')}
    </div>
  `;

  modalFooter.innerHTML = `
    <button class="btn btn-outline" onclick="closeModal('add-to-trip-modal')">Cancel</button>
    <button class="btn btn-secondary" onclick="openCreateTripPromptForDestination(${dest.id})">+ New Trip</button>
    <button class="btn btn-primary" onclick="confirmAddSelectedTripDestination(${dest.id})">Add to Selected Trip</button>
  `;

  openModal('add-to-trip-modal');
}

function confirmAddSelectedTripDestination(destId) {
  const selectedRadio = document.querySelector('input[name="target-trip-radio"]:checked');
  if (!selectedRadio) {
    showToast('Please select an itinerary or create a new trip.', 'error');
    return;
  }
  const tripId = parseInt(selectedRadio.value);
  executeAddDestinationToTrip(tripId, destId);
}

function openCreateTripPromptForDestination(destId) {
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;

  const modalTitle = document.getElementById('add-modal-title');
  const modalBody = document.getElementById('add-modal-body');
  const modalFooter = document.getElementById('add-modal-footer');

  modalTitle.textContent = `New Itinerary with ${dest.name}`;
  modalBody.innerHTML = `
    <div class="form-group">
      <label class="form-label" for="add-new-trip-name">Trip Name:</label>
      <input type="text" id="add-new-trip-name" class="form-control" value="${dest.city} Discovery Journey" />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="form-label" for="add-new-trip-start">Start Date:</label>
        <input type="date" id="add-new-trip-start" class="form-control" />
      </div>
      <div class="form-group">
        <label class="form-label" for="add-new-trip-return">Return Date:</label>
        <input type="date" id="add-new-trip-return" class="form-control" />
      </div>
    </div>
  `;

  const s = new Date();
  s.setDate(s.getDate() + 7);
  const r = new Date(s);
  r.setDate(r.getDate() + 5);
  setTimeout(() => {
    document.getElementById('add-new-trip-start').value = s.toISOString().split('T')[0];
    document.getElementById('add-new-trip-return').value = r.toISOString().split('T')[0];
  }, 0);

  modalFooter.innerHTML = `
    <button class="btn btn-outline" onclick="closeModal('add-to-trip-modal')">Cancel</button>
    <button class="btn btn-primary" onclick="executeCreateTripWithDestination(${dest.id})">Create &amp; Add</button>
  `;
}

/**
 * Creates a brand new trip with a chosen destination
 */
function executeCreateTripWithDestination(destId) {
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;

  const nameInput = document.getElementById('add-new-trip-name');
  const startInput = document.getElementById('add-new-trip-start');
  const returnInput = document.getElementById('add-new-trip-return');

  const tripName = nameInput.value.trim() || `${dest.city} Adventure`;
  const startDate = startInput.value;
  const returnDate = returnInput.value;

  if (new Date(returnDate) < new Date(startDate)) {
    showToast('Return date cannot be before start date.', 'error');
    return;
  }

  const s = new Date(startDate);
  const r = new Date(returnDate);
  const durationDays = Math.max(1, Math.ceil((r - s) / (1000 * 60 * 60 * 24)) + 1);

  // Default traveller is the active logged in user
  const defaultTraveller = {
    name: APP_STATE.currentUser.fullName,
    dob: '1999-01-01',
    gender: 'Male',
    category: 'General',
    ticketCost: dest.ticketPrice
  };

  const newTrip = {
    id: Date.now(),
    userId: APP_STATE.currentUser.id,
    tripName,
    startDate,
    returnDate,
    durationDays,
    destinations: [dest],
    travellers: [defaultTraveller],
    expenses: {
      tickets: dest.ticketPrice,
      stay: 8000.00,
      transport: 4500.00,
      food: 3500.00,
      total: dest.ticketPrice + 16000.00
    }
  };

  APP_STATE.activeTrips.unshift(newTrip);
  saveUserTrips();
  logUserActivity(`Created new trip '${tripName}' with ${dest.name}`);

  closeModal('add-to-trip-modal');
  showToast(`Created "${tripName}" with ${dest.name}!`, 'success');

  // Live UI updates
  renderDashboardStats();
  renderDashboardUpcomingWidget();
  renderDashboardActivity();
  if (APP_STATE.activeTab === 'trips') renderMyTrips();
}

/**
 * Adds destination to an existing trip and recalculates expenses
 */
function executeAddDestinationToTrip(tripId, destId) {
  const trip = APP_STATE.activeTrips.find(t => t.id === tripId);
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);

  if (!trip || !dest) return;

  // Duplicate Check
  if (trip.destinations.some(d => d.id === dest.id)) {
    showToast(`${dest.name} is already in "${trip.tripName}".`, 'error');
    closeModal('add-to-trip-modal');
    return;
  }

  // Add destination to trip
  trip.destinations.push(dest);

  // Recalculate ticket costs across all travellers
  let newTotalTickets = 0;
  trip.travellers = trip.travellers.map(t => {
    let tSum = 0;
    let tCat = 'General';
    trip.destinations.forEach(d => {
      const calc = calculateVisitorTicket(d.ticketPrice, t.dob, t.gender, trip.startDate);
      tSum += calc.finalPrice;
      tCat = calc.category;
    });
    newTotalTickets += tSum;
    return { ...t, category: tCat, ticketCost: tSum };
  });

  trip.expenses.tickets = newTotalTickets;
  trip.expenses.total = newTotalTickets + trip.expenses.stay + trip.expenses.transport + trip.expenses.food;

  saveUserTrips();
  logUserActivity(`Added ${dest.name} to '${trip.tripName}'`);

  closeModal('add-to-trip-modal');
  showToast(`Added ${dest.name} to "${trip.tripName}" successfully!`, 'success');

  // Live UI updates
  renderDashboardStats();
  renderDashboardUpcomingWidget();
  renderDashboardActivity();
  if (APP_STATE.activeTab === 'trips') renderMyTrips();
}

/**
 * Removes a destination from an existing trip
 */
function removeDestinationFromTrip(tripId, destId) {
  const trip = APP_STATE.activeTrips.find(t => t.id === tripId);
  if (!trip) return;

  const dest = trip.destinations.find(d => d.id === destId);
  const destName = dest ? dest.name : 'Attraction';

  trip.destinations = trip.destinations.filter(d => d.id !== destId);

  // Recalculate ticket costs
  let newTotalTickets = 0;
  trip.travellers = trip.travellers.map(t => {
    let tSum = 0;
    let tCat = 'General';
    trip.destinations.forEach(d => {
      const calc = calculateVisitorTicket(d.ticketPrice, t.dob, t.gender, trip.startDate);
      tSum += calc.finalPrice;
      tCat = calc.category;
    });
    newTotalTickets += tSum;
    return { ...t, category: tCat, ticketCost: tSum };
  });

  trip.expenses.tickets = newTotalTickets;
  trip.expenses.total = newTotalTickets + trip.expenses.stay + trip.expenses.transport + trip.expenses.food;

  saveUserTrips();
  logUserActivity(`Removed ${destName} from '${trip.tripName}'`);

  showToast(`Removed ${destName} from itinerary.`, 'info');

  renderDashboardStats();
  renderDashboardUpcomingWidget();
  renderDashboardActivity();
  if (APP_STATE.activeTab === 'trips') renderMyTrips();

  // If voucher modal is open, re-render it in place
  const voucherModal = document.getElementById('itinerary-modal');
  if (voucherModal && voucherModal.classList.contains('active')) {
    openItineraryModal(trip);
  }
}

// ==========================================================================
// 9. AGE-BASED TICKET PRICE CALCULATOR ENGINE
// ==========================================================================

function initCalculatorSection() {
  const destSelect = document.getElementById('calc-destination');
  destSelect.innerHTML = '';
  INDIAN_DESTINATIONS.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = `${d.name} (${d.city}) - ₹ ${d.ticketPrice.toFixed(2)}`;
    destSelect.appendChild(opt);
  });

  const future = new Date();
  future.setDate(future.getDate() + 7);
  document.getElementById('calc-date').value = future.toISOString().split('T')[0];

  destSelect.addEventListener('change', renderCalculator);
  document.getElementById('calc-date').addEventListener('change', renderCalculator);
  document.getElementById('btn-add-visitor').addEventListener('click', handleAddCalculatorVisitor);

  renderCalculator();
}

/**
 * Core OOP Discount Rule Engine
 */
function calculateVisitorTicket(basePrice, dobString, gender, visitDateString) {
  const dob = new Date(dobString);
  const visitDate = new Date(visitDateString);

  let age = visitDate.getFullYear() - dob.getFullYear();
  const m = visitDate.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && visitDate.getDate() < dob.getDate())) {
    age--;
  }
  age = Math.max(0, age);

  // Discount Rule 1: Under 8 -> 100% discount
  if (age < 8) {
    return {
      age,
      discountPercent: 100,
      discountAmount: basePrice,
      finalPrice: 0.00,
      category: 'Child (Under 8 - Free Entry)'
    };
  }

  // Discount Rule 2: Strictly Above 60 -> 50% discount
  if (age > 60) {
    const disc = basePrice * 0.50;
    return {
      age,
      discountPercent: 50,
      discountAmount: disc,
      finalPrice: basePrice - disc,
      category: 'Senior Citizen (50% Off)'
    };
  }

  // Discount Rule 3: Women (Ages 8 to 60) -> 50% discount
  if (gender === 'Female') {
    const disc = basePrice * 0.50;
    return {
      age,
      discountPercent: 50,
      discountAmount: disc,
      finalPrice: basePrice - disc,
      category: 'Woman (50% Off)'
    };
  }

  // Standard Visitor
  return {
    age,
    discountPercent: 0,
    discountAmount: 0.00,
    finalPrice: basePrice,
    category: 'General (Standard Rate)'
  };
}

function renderCalculator() {
  const destId = parseInt(document.getElementById('calc-destination').value);
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId) || INDIAN_DESTINATIONS[0];
  const visitDate = document.getElementById('calc-date').value || new Date().toISOString().split('T')[0];

  const listContainer = document.getElementById('calculator-visitor-list');
  listContainer.innerHTML = '';

  let totalBase = 0;
  let totalSavings = 0;
  let totalPayable = 0;

  APP_STATE.calculatorVisitors.forEach((vis, index) => {
    const res = calculateVisitorTicket(dest.ticketPrice, vis.dob, vis.gender, visitDate);
    totalBase += dest.ticketPrice;
    totalSavings += res.discountAmount;
    totalPayable += res.finalPrice;

    const item = document.createElement('div');
    item.className = 'visitor-item';
    item.innerHTML = `
      <div class="visitor-info">
        <h4>${vis.name} (${vis.gender}, Age ${res.age})</h4>
        <p>DOB: ${vis.dob} &bull; <span class="visitor-badge ${res.discountPercent > 0 ? 'badge-discount' : 'badge-full'}">${res.category}</span></p>
      </div>
      <div style="display:flex; align-items:center;">
        <div class="visitor-price">₹ ${res.finalPrice.toFixed(2)}</div>
        <button class="visitor-remove" onclick="removeCalculatorVisitor(${index})">&times;</button>
      </div>
    `;
    listContainer.appendChild(item);
  });

  document.getElementById('calc-stat-travellers').textContent = APP_STATE.calculatorVisitors.length;
  document.getElementById('calc-stat-base').textContent = `₹ ${totalBase.toFixed(2)}`;
  document.getElementById('calc-stat-savings').textContent = `₹ ${totalSavings.toFixed(2)}`;
  document.getElementById('calc-stat-payable').textContent = `₹ ${totalPayable.toFixed(2)}`;
}

function handleAddCalculatorVisitor() {
  const nameInput = document.getElementById('calc-visitor-name');
  const dobInput = document.getElementById('calc-visitor-dob');
  const genderInput = document.getElementById('calc-visitor-gender');

  const name = nameInput.value.trim();
  const dob = dobInput.value;
  const gender = genderInput.value;

  if (!name) {
    showToast('Please enter the traveller\'s name.', 'error');
    return;
  }
  if (!dob) {
    showToast('Please select the date of birth.', 'error');
    return;
  }

  APP_STATE.calculatorVisitors.push({ name, dob, gender });
  nameInput.value = '';
  renderCalculator();
  showToast(`Added ${name} to calculator list`, 'success');
}

function removeCalculatorVisitor(index) {
  APP_STATE.calculatorVisitors.splice(index, 1);
  renderCalculator();
}

// ==========================================================================
// 10. TRIP PLANNER & FINANCIAL CHARTS SECTION
// ==========================================================================

function initPlannerSection() {
  // Populate attractions dropdown
  const destSelect = document.getElementById('planner-dest-select');
  destSelect.innerHTML = '';
  INDIAN_DESTINATIONS.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = `${d.name} (${d.city}, ${d.state}) - ₹ ${d.ticketPrice.toFixed(0)}`;
    destSelect.appendChild(opt);
  });

  // Default dates
  const s = new Date();
  s.setDate(s.getDate() + 10);
  const r = new Date(s);
  r.setDate(r.getDate() + 5);

  document.getElementById('planner-start-date').value = s.toISOString().split('T')[0];
  document.getElementById('planner-return-date').value = r.toISOString().split('T')[0];

  // Pre-fill initial draft spots
  if (APP_STATE.selectedPlannerSpots.length === 0) {
    APP_STATE.selectedPlannerSpots = [INDIAN_DESTINATIONS[0], INDIAN_DESTINATIONS[2]];
  }

  if (APP_STATE.plannerTravellers.length === 0) {
    APP_STATE.plannerTravellers = [
      { name: 'Shubham Sharma', dob: '1999-07-14', gender: 'Male' },
      { name: 'Priya Sharma', dob: '2001-08-22', gender: 'Female' }
    ];
  }

  // Event Listeners
  document.getElementById('btn-add-spot-planner').addEventListener('click', () => {
    const spotId = parseInt(document.getElementById('planner-dest-select').value);
    addDestinationToDraftPlanner(spotId);
  });

  document.getElementById('btn-add-planner-traveller').addEventListener('click', handleAddPlannerTraveller);

  ['planner-stay-input', 'planner-travel-input', 'planner-food-input', 'planner-start-date', 'planner-return-date'].forEach(id => {
    document.getElementById(id).addEventListener('input', updatePlannerCalculations);
  });

  document.getElementById('btn-save-trip').addEventListener('click', handleSaveTrip);

  renderPlannerDestinations();
  renderPlannerTravellers();
  updatePlannerCalculations();
}

function addDestinationToDraftPlanner(destId) {
  const dest = INDIAN_DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;

  if (APP_STATE.selectedPlannerSpots.some(d => d.id === dest.id)) {
    showToast(`${dest.name} is already in your itinerary.`, 'error');
    return;
  }

  APP_STATE.selectedPlannerSpots.push(dest);
  renderPlannerDestinations();
  updatePlannerCalculations();
  showToast(`Added ${dest.name} to itinerary draft.`, 'success');
}

function removeDestinationFromDraftPlanner(destId) {
  APP_STATE.selectedPlannerSpots = APP_STATE.selectedPlannerSpots.filter(d => d.id !== destId);
  renderPlannerDestinations();
  updatePlannerCalculations();
}

function renderPlannerDestinations() {
  const container = document.getElementById('planner-selected-chips');
  container.innerHTML = '';

  if (APP_STATE.selectedPlannerSpots.length === 0) {
    container.innerHTML = `<span style="font-size:13px; color:#94a3b8; padding:6px;">No attractions selected yet. Choose an attraction above and click "+ Add Attraction".</span>`;
    return;
  }

  APP_STATE.selectedPlannerSpots.forEach(dest => {
    const chip = document.createElement('span');
    chip.className = 'spot-chip';
    chip.innerHTML = `
      ${dest.name} (₹ ${dest.ticketPrice.toFixed(0)})
      <button class="chip-remove" onclick="removeDestinationFromDraftPlanner(${dest.id})">&times;</button>
    `;
    container.appendChild(chip);
  });
}

function handleAddPlannerTraveller() {
  const nameInput = document.getElementById('planner-traveller-name');
  const dobInput = document.getElementById('planner-traveller-dob');
  const genderInput = document.getElementById('planner-traveller-gender');

  const name = nameInput.value.trim();
  const dob = dobInput.value;
  const gender = genderInput.value;

  if (!name) {
    showToast('Please enter the traveller\'s name.', 'error');
    return;
  }
  if (!dob) {
    showToast('Please select the date of birth.', 'error');
    return;
  }

  APP_STATE.plannerTravellers.push({ name, dob, gender });
  nameInput.value = '';
  renderPlannerTravellers();
  updatePlannerCalculations();
}

function removePlannerTraveller(index) {
  APP_STATE.plannerTravellers.splice(index, 1);
  renderPlannerTravellers();
  updatePlannerCalculations();
}

function renderPlannerTravellers() {
  const container = document.getElementById('planner-travellers-list');
  container.innerHTML = '';
  const startDate = document.getElementById('planner-start-date').value || new Date().toISOString().split('T')[0];

  APP_STATE.plannerTravellers.forEach((t, idx) => {
    let travellerTicketSum = 0;
    let category = 'General';

    APP_STATE.selectedPlannerSpots.forEach(dest => {
      const res = calculateVisitorTicket(dest.ticketPrice, t.dob, t.gender, startDate);
      travellerTicketSum += res.finalPrice;
      category = res.category;
    });

    const item = document.createElement('div');
    item.className = 'visitor-item';
    item.innerHTML = `
      <div class="visitor-info">
        <h4>${t.name} (${t.gender})</h4>
        <p>DOB: ${t.dob} &bull; <span class="visitor-badge badge-discount">${category}</span></p>
      </div>
      <div style="display:flex; align-items:center;">
        <div class="visitor-price">₹ ${travellerTicketSum.toFixed(2)}</div>
        <button class="visitor-remove" onclick="removePlannerTraveller(${idx})">&times;</button>
      </div>
    `;
    container.appendChild(item);
  });
}

function updatePlannerCalculations() {
  const startDateStr = document.getElementById('planner-start-date').value;
  const returnDateStr = document.getElementById('planner-return-date').value;

  let durationDays = 1;
  if (startDateStr && returnDateStr) {
    const s = new Date(startDateStr);
    const r = new Date(returnDateStr);
    const diff = Math.ceil((r - s) / (1000 * 60 * 60 * 24)) + 1;
    durationDays = diff > 0 ? diff : 1;
  }
  const badge = document.getElementById('planner-duration-badge');
  if (badge) badge.textContent = `${durationDays} Days Tour`;

  let totalTickets = 0;
  APP_STATE.plannerTravellers.forEach(t => {
    APP_STATE.selectedPlannerSpots.forEach(d => {
      const res = calculateVisitorTicket(d.ticketPrice, t.dob, t.gender, startDateStr);
      totalTickets += res.finalPrice;
    });
  });

  const stay = Math.max(0, parseFloat(document.getElementById('planner-stay-input').value) || 0);
  const travel = Math.max(0, parseFloat(document.getElementById('planner-travel-input').value) || 0);
  const food = Math.max(0, parseFloat(document.getElementById('planner-food-input').value) || 0);
  const grandTotal = totalTickets + stay + travel + food;

  document.getElementById('planner-stat-tickets').textContent = `₹ ${totalTickets.toFixed(2)}`;
  document.getElementById('planner-stat-total').textContent = `₹ ${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  renderPlannerChart(totalTickets, stay, travel, food);
}

function renderPlannerChart(tickets = 300, stay = 12000, travel = 6500, food = 5500) {
  const canvas = document.getElementById('planner-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const data = [
    { label: 'Tickets', value: tickets, color: '#0f766e' },
    { label: 'Stay', value: stay, color: '#f97316' },
    { label: 'Transport', value: travel, color: '#0f172a' },
    { label: 'Food', value: food, color: '#d97706' }
  ];

  const total = data.reduce((acc, cur) => acc + cur.value, 0);
  if (total <= 0) return;

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(centerX, centerY) - 10;
  let startAngle = -0.5 * Math.PI;

  data.forEach(item => {
    const sliceAngle = (item.value / total) * 2 * Math.PI;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
    ctx.arc(centerX, centerY, radius * 0.55, startAngle + sliceAngle, startAngle, true);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();
    startAngle += sliceAngle;
  });

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Budget', centerX, centerY - 6);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('Breakdown', centerX, centerY + 10);
}

function handleSaveTrip() {
  if (!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn) {
    showToast('Please sign in to save your trip itinerary.', 'error');
    openAuthModal('login');
    return;
  }

  const tripName = document.getElementById('planner-trip-name').value.trim();
  const startDate = document.getElementById('planner-start-date').value;
  const returnDate = document.getElementById('planner-return-date').value;

  if (!tripName) {
    showToast('Please give your trip an itinerary name.', 'error');
    return;
  }
  if (!startDate || !returnDate) {
    showToast('Please choose valid travel dates.', 'error');
    return;
  }
  if (new Date(returnDate) < new Date(startDate)) {
    showToast('Return date cannot be earlier than start date.', 'error');
    return;
  }
  if (APP_STATE.selectedPlannerSpots.length === 0) {
    showToast('Please add at least one tourist attraction.', 'error');
    return;
  }
  if (APP_STATE.plannerTravellers.length === 0) {
    showToast('Please add at least one traveller.', 'error');
    return;
  }

  let totalTickets = 0;
  const travellersFormatted = APP_STATE.plannerTravellers.map(t => {
    let tSum = 0;
    let tCat = 'General';
    APP_STATE.selectedPlannerSpots.forEach(d => {
      const res = calculateVisitorTicket(d.ticketPrice, t.dob, t.gender, startDate);
      tSum += res.finalPrice;
      tCat = res.category;
    });
    return { ...t, category: tCat, ticketCost: tSum };
  });

  travellersFormatted.forEach(t => totalTickets += t.ticketCost);
  const stay = Math.max(0, parseFloat(document.getElementById('planner-stay-input').value) || 0);
  const travel = Math.max(0, parseFloat(document.getElementById('planner-travel-input').value) || 0);
  const food = Math.max(0, parseFloat(document.getElementById('planner-food-input').value) || 0);
  const total = totalTickets + stay + travel + food;

  const s = new Date(startDate);
  const r = new Date(returnDate);
  const durationDays = Math.ceil((r - s) / (1000 * 60 * 60 * 24)) + 1;

  const newTrip = {
    id: Date.now(),
    userId: APP_STATE.currentUser.id,
    tripName,
    startDate,
    returnDate,
    durationDays,
    destinations: [...APP_STATE.selectedPlannerSpots],
    travellers: travellersFormatted,
    expenses: {
      tickets: totalTickets,
      stay,
      transport: travel,
      food,
      total
    }
  };

  APP_STATE.activeTrips.unshift(newTrip);
  saveUserTrips();
  logUserActivity(`Saved trip '${tripName}' with ${newTrip.destinations.length} places`);

  showToast('Trip itinerary saved successfully!', 'success');
  renderDashboardStats();
  renderDashboardUpcomingWidget();
  renderDashboardActivity();
  openItineraryModal(newTrip);
}

// ==========================================================================
// 11. MY SAVED TRIPS SECTION
// ==========================================================================

function initMyTripsSection() {
  renderMyTrips();
}

function getTripStatus(startDateStr, returnDateStr) {
  const today = new Date().toISOString().split('T')[0];
  if (returnDateStr < today) {
    return { label: 'Completed', className: 'completed' };
  } else if (startDateStr <= today && returnDateStr >= today) {
    return { label: 'Active Now', className: 'active' };
  } else {
    return { label: 'Upcoming', className: 'upcoming' };
  }
}

function renderMyTrips() {
  const container = document.getElementById('my-trips-list');
  if (!container) return;
  container.innerHTML = '';

  const trips = APP_STATE.activeTrips;

  if (!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn || trips.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; background:#fff; border-radius:12px; border:1px solid #e2e8f0;">
        <h3 style="color:#0f172a; margin-bottom:8px;">No Saved Trips Found</h3>
        <p style="color:#64748b; margin-bottom:16px;">
          ${!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn ? 'Please sign in to view and organize your saved itineraries.' : 'You haven\'t planned any trips yet.'}
        </p>
        <button class="btn btn-primary" onclick="${!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn ? 'openAuthModal(\'login\')' : 'switchTab(\'planner\')'}">
          ${!APP_STATE.currentUser || !APP_STATE.currentUser.isLoggedIn ? 'Sign In to GoPlan' : '+ Plan Your First Trip'}
        </button>
      </div>`;
    return;
  }

  trips.forEach(trip => {
    const status = getTripStatus(trip.startDate, trip.returnDate);
    const card = document.createElement('div');
    card.className = 'trip-card';
    card.innerHTML = `
      <div>
        <div class="trip-header">
          <h3>${trip.tripName}</h3>
          <span class="trip-status-badge ${status.className}">${status.label}</span>
        </div>
        <div class="trip-dates">
          ${trip.startDate} to ${trip.returnDate} &bull; ${trip.durationDays} Days &bull; ${trip.travellers.length} Travellers
        </div>
        <div class="trip-dest-tags">
          ${trip.destinations.map(d => `<span class="trip-dest-pill">${d.name}</span>`).join('')}
        </div>
        <div class="trip-breakdown">
          <div class="trip-breakdown-row"><span>Entry Tickets:</span> <span>₹ ${trip.expenses.tickets.toFixed(2)}</span></div>
          <div class="trip-breakdown-row"><span>Accommodation:</span> <span>₹ ${trip.expenses.stay.toFixed(2)}</span></div>
          <div class="trip-breakdown-row"><span>Transportation:</span> <span>₹ ${trip.expenses.transport.toFixed(2)}</span></div>
          <div class="trip-breakdown-row"><span>Food:</span> <span>₹ ${trip.expenses.food.toFixed(2)}</span></div>
          <div class="trip-breakdown-row total"><span>Total Budget:</span> <span>₹ ${trip.expenses.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
        </div>
      </div>
      <div class="trip-actions">
        <button class="btn btn-outline btn-sm" onclick="viewTripSummary(${trip.id})">View Voucher</button>
        <button class="btn btn-secondary btn-sm" onclick="editTripDates(${trip.id})">Edit Dates</button>
        <button class="btn btn-danger btn-sm" onclick="openDeleteTripModal(${trip.id})">Delete</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function viewTripSummary(tripId) {
  const trip = APP_STATE.activeTrips.find(t => t.id === tripId);
  if (trip) openItineraryModal(trip);
}

function editTripDates(tripId) {
  const trip = APP_STATE.activeTrips.find(t => t.id === tripId);
  if (!trip) return;

  const newStart = prompt('Enter new Start Date (YYYY-MM-DD):', trip.startDate);
  if (!newStart) return;
  const newReturn = prompt('Enter new Return Date (YYYY-MM-DD):', trip.returnDate);
  if (!newReturn) return;

  if (new Date(newReturn) < new Date(newStart)) {
    alert('Return date cannot be earlier than start date.');
    return;
  }

  const s = new Date(newStart);
  const r = new Date(newReturn);
  trip.startDate = newStart;
  trip.returnDate = newReturn;
  trip.durationDays = Math.ceil((r - s) / (1000 * 60 * 60 * 24)) + 1;

  saveUserTrips();
  logUserActivity(`Updated travel dates for '${trip.tripName}'`);
  renderMyTrips();
  renderDashboardStats();
  renderDashboardUpcomingWidget();
  showToast('Travel dates updated successfully!', 'success');
}

function openDeleteTripModal(tripId) {
  APP_STATE.tripToDeleteId = tripId;
  const trip = APP_STATE.activeTrips.find(t => t.id === tripId);
  const msg = document.getElementById('delete-modal-msg');
  if (trip && msg) {
    msg.textContent = `Are you sure you want to delete "${trip.tripName}"? All destination selections, tickets, and expense estimates will be removed.`;
  }
  document.getElementById('btn-confirm-delete').onclick = confirmDeleteTrip;
  openModal('delete-modal');
}

function confirmDeleteTrip() {
  if (!APP_STATE.tripToDeleteId) return;
  const trip = APP_STATE.activeTrips.find(t => t.id === APP_STATE.tripToDeleteId);
  const tripName = trip ? trip.tripName : 'Trip';

  APP_STATE.activeTrips = APP_STATE.activeTrips.filter(t => t.id !== APP_STATE.tripToDeleteId);
  saveUserTrips();
  logUserActivity(`Deleted itinerary '${tripName}'`);

  closeModal('delete-modal');
  APP_STATE.tripToDeleteId = null;

  renderMyTrips();
  renderDashboardStats();
  renderDashboardUpcomingWidget();
  renderDashboardActivity();
  showToast(`"${tripName}" was deleted.`, 'info');
}

// ==========================================================================
// 12. ITINERARY VOUCHER & PRINT MODAL
// ==========================================================================

function openItineraryModal(trip) {
  const content = document.getElementById('itinerary-modal-content');
  content.innerHTML = `
    <div id="printable-voucher" style="padding:8px;">
      <div style="border-bottom:2px solid #0f766e; padding-bottom:14px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h2 style="color:#0f766e; font-size:22px; font-weight:800; margin:0;">GoPlan &bull; Official Travel Voucher</h2>
          <p style="font-size:12px; color:#64748b; margin:2px 0 0 0;">Tour Itinerary &amp; Budget Confirmation</p>
        </div>
        <div style="text-align:right;">
          <span style="background:#dcfce7; color:#166534; font-weight:700; font-size:12px; padding:4px 12px; border-radius:999px;">
            ${trip.durationDays} Days Itinerary
          </span>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:18px; font-size:13px;">
        <div><strong>Itinerary Name:</strong> ${trip.tripName}</div>
        <div><strong>Travel Dates:</strong> ${trip.startDate} to ${trip.returnDate}</div>
        <div><strong>Travellers:</strong> ${trip.travellers.length} registered</div>
        <div><strong>Total Budget:</strong> ₹ ${trip.expenses.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
      </div>

      <h4 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:8px; border-bottom:1px solid #e2e8f0; padding-bottom:4px; display:flex; justify-content:space-between;">
        <span>1. Selected Tourist Attractions (${trip.destinations.length})</span>
      </h4>
      <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:18px;">
        ${trip.destinations.map(d => `
          <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:8px 12px; border-radius:6px; font-size:13px;">
            <div>
              <strong>${d.name}</strong> (${d.city}, ${d.state}) &bull; <span style="color:#0f766e; font-weight:600;">${d.category}</span> &bull; Ticket: ₹ ${d.ticketPrice.toFixed(2)}
            </div>
            <button class="btn btn-ghost btn-sm" style="color:#ef4444 !important; padding:2px 6px;" title="Remove from Trip" onclick="removeDestinationFromTrip(${trip.id}, ${d.id})">
              &times; Remove
            </button>
          </div>
        `).join('')}
      </div>

      <h4 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:8px; border-bottom:1px solid #e2e8f0; padding-bottom:4px;">
        2. Travellers &amp; Age Discount Breakdown
      </h4>
      <div style="font-size:12px; margin-bottom:18px; overflow-x:auto;">
        <table style="width:100%; border-collapse:collapse; text-align:left;">
          <thead>
            <tr style="background:#f1f5f9; color:#475569;">
              <th style="padding:8px;">Traveller Name</th>
              <th style="padding:8px;">Gender</th>
              <th style="padding:8px;">Discount Category</th>
              <th style="padding:8px; text-align:right;">Payable Tickets</th>
            </tr>
          </thead>
          <tbody>
            ${trip.travellers.map(t => `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:8px; font-weight:600;">${t.name}</td>
                <td style="padding:8px;">${t.gender}</td>
                <td style="padding:8px;"><span class="visitor-badge badge-discount">${t.category}</span></td>
                <td style="padding:8px; text-align:right; font-weight:700;">₹ ${t.ticketCost.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <h4 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:8px; border-bottom:1px solid #e2e8f0; padding-bottom:4px;">
        3. Estimated Budget Breakdown
      </h4>
      <div style="font-size:13px; line-height:1.7;">
        <div style="display:flex; justify-content:space-between;"><span>Tourist Entry Tickets:</span> <strong>₹ ${trip.expenses.tickets.toFixed(2)}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>Accommodation &amp; Hotel Stay:</span> <strong>₹ ${trip.expenses.stay.toFixed(2)}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>Transportation:</span> <strong>₹ ${trip.expenses.transport.toFixed(2)}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>Food &amp; Dining:</span> <strong>₹ ${trip.expenses.food.toFixed(2)}</strong></div>
        <div style="display:flex; justify-content:space-between; margin-top:8px; padding-top:8px; border-top:2px solid #0f766e; font-size:16px; color:#0f766e;">
          <strong>TOTAL TRIP BUDGET:</strong> <strong>₹ ${trip.expenses.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-print-itinerary').onclick = () => {
    window.print();
  };

  openModal('itinerary-modal');
}

// ==========================================================================
// 13. MODAL & TOAST HELPERS
// ==========================================================================

function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('active');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('active');
}

function showToast(message, type = 'info') {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.className = 'toast show';
  if (type === 'success') toast.classList.add('toast-success');
  if (type === 'error') toast.classList.add('toast-error');

  setTimeout(() => {
    toast.className = 'toast';
  }, 3500);
}
