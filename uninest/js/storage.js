/* ===== STORAGE.JS | SHARED | localStorage helpers, seed data, navbar, toast, confirm box ===== */

// Reads JSON from localStorage. Input: key, fallback value. Output: parsed data or fallback.
function load(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
// Saves any value as JSON text under a key.
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function getUsers() { return load('users', []); }
function saveUsers(list) { save('users', list); }
function getListings() { return load('listings', []); }
function saveListings(list) { save('listings', list); }
function getInquiries() { return load('inquiries', []); }
function saveInquiries(list) { save('inquiries', list); }
function getFavourites() { return load('favourites', []); }
function saveFavourites(list) { save('favourites', list); }

// Makes a unique id like "u_k3j2h1". Input: prefix letter(s).
function newId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

// ---- session ----
function getSession() { return load('session', null); }
function setSession(user) { save('session', { userId: user.id, role: user.role }); }
function clearSession() { localStorage.removeItem('session'); }
// Returns the logged-in user object (or null if nobody / blocked user).
function getCurrentUser() {
  var s = getSession();
  if (!s) return null;
  var user = getUsers().find(function (u) { return u.id === s.userId; });
  return user && user.status === 'active' ? user : null;
}
// Page guard. roles = array of allowed roles (optional). Redirects to login if not allowed.
function requireLogin(roles) {
  var user = getCurrentUser();
  if (!user || (roles && roles.indexOf(user.role) === -1)) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

// ---- seed data (runs only on the very first visit) ----
function seedData() {
  if (localStorage.getItem('seeded')) return;
  var day = 86400000;
  function ago(n) { return new Date(Date.now() - n * day).toISOString(); }

  var users = [
    { id: 'u1', name: 'Admin User', email: 'admin@lpu.in', password: 'Admin@123', phone: '9000000001', regNo: '', role: 'admin' },
    { id: 'u2', name: 'Ramesh Sharma', email: 'ramesh@gmail.com', password: 'Owner@123', phone: '9876501234', regNo: '', role: 'landlord' },
    { id: 'u3', name: 'Kuldeep Singh', email: 'kuldeep@gmail.com', password: 'Owner@123', phone: '9876505678', regNo: '', role: 'landlord' },
    { id: 'u4', name: 'Simran Kaur', email: 'simran@gmail.com', password: 'Student@123', phone: '9812345678', regNo: '12345678', role: 'student' },
    { id: 'u5', name: 'Aarav Mehta', email: 'aarav@gmail.com', password: 'Student@123', phone: '9823456789', regNo: '12345679', role: 'student' },
    { id: 'u6', name: 'Priya Verma', email: 'priya@gmail.com', password: 'Student@123', phone: '9834567890', regNo: '12345680', role: 'student' }
  ];
  users.forEach(function (u, i) { u.status = 'active'; u.photo = ''; u.createdAt = ago(30 - i); });

  // [id, owner, title, type, rent, location, distanceKm, gender, amenities, status, emoji]
  var rows = [
    ['l1', 'u2', 'Sharma Boys PG', 'PG', 5500, 'Law Gate', 0.8, 'Male', ['WiFi', 'Food', 'Laundry'], 'Approved', '🏠'],
    ['l2', 'u3', 'Green View Girls PG', 'PG', 6500, 'Chaheru', 1.5, 'Female', ['WiFi', 'Food', 'AC'], 'Approved', '🌿'],
    ['l3', 'u2', '2BHK Flat near Gate 3', 'Flat', 14000, 'Law Gate', 1.0, 'Any', ['WiFi', 'Parking', 'AC'], 'Approved', '🏢'],
    ['l4', 'u3', 'Budget Single Room', 'Room', 3500, 'Phagwara', 6, 'Any', ['WiFi'], 'Approved', '🛏️'],
    ['l5', 'u2', 'Campus Edge Hostel', 'Hostel', 7500, 'Chaheru', 0.5, 'Male', ['WiFi', 'Food', 'Laundry', 'AC'], 'Approved', '🏫'],
    ['l6', 'u3', 'Sunrise Girls Hostel', 'Hostel', 8000, 'Law Gate', 0.7, 'Female', ['WiFi', 'Food', 'Laundry'], 'Booked', '🌅'],
    ['l7', 'u2', 'Highway Side Studio', 'Flat', 9500, 'Jalandhar Highway', 3, 'Any', ['WiFi', 'Parking'], 'Approved', '🛣️'],
    ['l8', 'u3', 'Singh Family Rooms', 'Room', 4200, 'Chaheru', 1.8, 'Male', ['WiFi', 'Laundry'], 'Pending', '🚪'],
    ['l9', 'u2', 'Premium AC PG', 'PG', 9000, 'Law Gate', 0.9, 'Female', ['WiFi', 'Food', 'AC', 'Laundry'], 'Pending', '❄️'],
    ['l10', 'u3', 'Old Town Room', 'Room', 3000, 'Phagwara', 7, 'Any', [], 'Rejected', '🏚️'],
    ['l11', 'u2', 'Shared 3BHK Flat (per bed)', 'Flat', 4800, 'Chaheru', 1.2, 'Any', ['WiFi', 'Parking'], 'Approved', '🛋️'],
    ['l12', 'u3', 'Scholars Den PG', 'PG', 5000, 'Jalandhar Highway', 4, 'Male', ['WiFi', 'Food'], 'Rented', '📚']
  ];
  var listings = rows.map(function (r, i) {
    var owner = users.find(function (u) { return u.id === r[1]; });
    return { id: r[0], ownerId: r[1], title: r[2], type: r[3], rent: r[4], location: r[5], distanceKm: r[6],
      gender: r[7], amenities: r[8], description: r[3] + ' in ' + r[5] + ', about ' + r[6] + ' km from LPU. Safe and student friendly.',
      image: r[10], contact: owner.phone, status: r[9], createdAt: ago(25 - i) };
  });

  // [listing, student, status, message]
  var inq = [
    ['l1', 'u4', 'Sent', 'Is a single bed available from January?'],
    ['l2', 'u5', 'Accepted', 'Can I visit this Sunday?'],
    ['l3', 'u6', 'Rejected', 'We are 3 students, is sharing allowed?'],
    ['l5', 'u4', 'Cancelled', 'Please share the food menu.'],
    ['l7', 'u5', 'Sent', 'Is parking free for a bike?'],
    ['l11', 'u6', 'Accepted', 'Interested in one bed, can I visit?']
  ];
  var inquiries = inq.map(function (q, i) {
    var l = listings.find(function (x) { return x.id === q[0]; });
    return { id: 'i' + (i + 1), listingId: q[0], studentId: q[1], ownerId: l.ownerId, message: q[3],
      visitDate: ago(-3 - i).slice(0, 10), status: q[2], createdAt: ago(10 - i), updatedAt: ago(9 - i) };
  });

  saveUsers(users); saveListings(listings); saveInquiries(inquiries); saveFavourites([]);
  localStorage.setItem('seeded', 'yes');
}
seedData();

// ---- navbar (same on every page). active = file name of the current page ----
function renderNavbar(active) {
  var box = document.getElementById('navbar');
  if (!box) return;
  var user = getCurrentUser();
  var links = [['index.html', 'Home'], ['listings.html', 'Listings']];
  if (user) {
    links.push(['dashboard.html', 'Dashboard']);
    if (user.role === 'landlord') links.push(['add-listing.html', 'Add Listing']);
    if (user.role !== 'admin') links.push(['my-inquiries.html', 'Inquiries']);
    if (user.role === 'admin') links.push(['admin.html', 'Admin']);
    links.push(['profile.html', 'Profile']);
  } else {
    links.push(['login.html', 'Login'], ['register.html', 'Register']);
  }
  var html = '<nav class="navbar"><a class="brand" href="index.html">🏡 UniNest <span>LPU</span></a>' +
    '<button class="hamburger" id="menuBtn" aria-label="Open menu" aria-expanded="false">☰</button>' +
    '<ul class="nav-links" id="navLinks">';
  links.forEach(function (l) {
    html += '<li><a href="' + l[0] + '"' + (l[0] === active ? ' class="active"' : '') + '>' + l[1] + '</a></li>';
  });
  if (user) html += '<li><button class="btn btn-sm btn-outline" id="logoutBtn">Logout</button></li>';
  html += '<li><button class="theme-btn" id="themeBtn"></button></li></ul></nav>';
  box.innerHTML = html;

  document.getElementById('menuBtn').addEventListener('click', function () {
    var open = document.getElementById('navLinks').classList.toggle('open');
    this.setAttribute('aria-expanded', open);
  });
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  updateThemeButton();
  var out = document.getElementById('logoutBtn');
  if (out) out.addEventListener('click', logout);
}

// ---- toast notification. type: 'success' | 'error' | 'info' ----
function showToast(message, type) {
  var box = document.getElementById('toastBox');
  if (!box) { box = document.createElement('div'); box.id = 'toastBox'; document.body.appendChild(box); }
  var t = document.createElement('div');
  t.className = 'toast ' + (type || 'info');
  t.setAttribute('role', 'status');
  t.textContent = message;
  box.appendChild(t);
  setTimeout(function () { t.remove(); }, 3000);
}

// ---- confirmation modal (used before delete actions). onYes runs if user confirms ----
function confirmBox(message, onYes) {
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><p id="cbMsg"></p><div class="modal-actions">' +
    '<button class="btn btn-outline btn-sm" id="cbNo">Cancel</button><button class="btn btn-danger btn-sm" id="cbYes">Yes, continue</button></div></div>';
  document.body.appendChild(overlay);
  document.getElementById('cbMsg').textContent = message;
  document.getElementById('cbNo').onclick = function () { overlay.remove(); };
  document.getElementById('cbYes').onclick = function () { overlay.remove(); onYes(); };
}

// ---- tiny helper to build an element. Input: tag, css class, text. Output: element ----
function makeEl(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
