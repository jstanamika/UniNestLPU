/* ===== AUTH.JS | Student A | Feature 1: Registration, Login, Logout, session guard ===== */

// Where each role lands after login.
function redirectByRole(role) {
  if (role === 'admin') window.location.href = 'admin.html';
  else if (role === 'landlord') window.location.href = 'dashboard.html';
  else window.location.href = 'listings.html';
}

// Logout: removes the session and returns to login page.
function logout() {
  clearSession();
  window.location.href = 'login.html';
}

// ---------- REGISTER ----------
function initRegister() {
  if (getCurrentUser()) { redirectByRole(getCurrentUser().role); return; }
  var form = document.getElementById('registerForm');
  var role = document.getElementById('role');
  var regGroup = document.getElementById('regNoGroup');
  var f = { name: document.getElementById('name'), email: document.getElementById('email'),
    phone: document.getElementById('phone'), regNo: document.getElementById('regNo'),
    pass: document.getElementById('password'), confirm: document.getElementById('confirm') };

  // Registration number is only needed for students
  role.addEventListener('change', function () {
    regGroup.classList.toggle('hidden', role.value !== 'student');
  });
  // Live validation while typing
  f.name.addEventListener('input', function () { validateName(f.name); });
  f.email.addEventListener('input', function () { validateEmail(f.email, true); });
  f.phone.addEventListener('input', function () { validatePhone(f.phone); });
  f.regNo.addEventListener('input', function () { validateRegNo(f.regNo, role.value === 'student'); });
  f.pass.addEventListener('input', function () { validatePassword(f.pass); if (f.confirm.value) validateConfirm(f.pass, f.confirm); });
  f.confirm.addEventListener('input', function () { validateConfirm(f.pass, f.confirm); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var isStudent = role.value === 'student';
    var results = [validateName(f.name), validateEmail(f.email, true), validatePhone(f.phone),
      validateRegNo(f.regNo, isStudent), validatePassword(f.pass), validateConfirm(f.pass, f.confirm)];
    if (results.indexOf(false) !== -1) { showToast('Please fix the highlighted fields', 'error'); return; }

    var users = getUsers();
    users.push({ id: newId('u'), name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(),
      password: f.pass.value, phone: f.phone.value.trim(), regNo: isStudent ? f.regNo.value.trim() : '',
      role: role.value, status: 'active', photo: '', createdAt: new Date().toISOString() });
    saveUsers(users);
    showToast('Account created. Please log in.', 'success');
    setTimeout(function () { window.location.href = 'login.html'; }, 1100);
  });
}

// ---------- LOGIN ----------
function initLogin() {
  if (getCurrentUser()) { redirectByRole(getCurrentUser().role); return; }
  var form = document.getElementById('loginForm');
  var email = document.getElementById('email');
  var pass = document.getElementById('password');
  var formError = document.getElementById('formError');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formError.textContent = '';
    var ok1 = validateEmail(email, false);
    var ok2 = validateRequired(pass, 'Password');
    if (!ok1 || !ok2) return;

    var user = getUsers().find(function (u) {
      return u.email.toLowerCase() === email.value.trim().toLowerCase() && u.password === pass.value;
    });
    if (!user) { formError.textContent = 'Wrong email or password. Check the details and try again.'; return; }
    if (user.status === 'blocked') { formError.textContent = 'This account is blocked. Contact the admin.'; return; }

    setSession(user);
    showToast('Welcome back, ' + user.name.split(' ')[0] + '!', 'success');
    setTimeout(function () { redirectByRole(user.role); }, 700);
  });
}
