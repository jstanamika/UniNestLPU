/* ===== PROFILE.JS | Student A | Feature 2: Profile management ===== */
var currentUser = null;

// Shows the avatar: uploaded photo if present, otherwise initials. Input: user object.
function renderAvatar(user) {
  var box = document.getElementById('avatarBox');
  box.innerHTML = '';
  if (user.photo) {
    var img = document.createElement('img');
    img.className = 'avatar'; img.src = user.photo; img.alt = 'Profile photo of ' + user.name;
    box.appendChild(img);
  } else {
    var div = document.createElement('div');
    div.className = 'avatar';
    div.textContent = user.name.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
    box.appendChild(div);
  }
}

// Fills the left summary card and the edit form from the saved user.
function fillProfile() {
  renderAvatar(currentUser);
  document.getElementById('sumName').textContent = currentUser.name;
  document.getElementById('sumEmail').textContent = currentUser.email;
  document.getElementById('sumRole').textContent = currentUser.role;
  document.getElementById('pName').value = currentUser.name;
  document.getElementById('pEmail').value = currentUser.email;
  document.getElementById('pPhone').value = currentUser.phone;
  document.getElementById('pRegNo').value = currentUser.regNo || '';
  document.getElementById('regRow').classList.toggle('hidden', currentUser.role !== 'student');
}

// Saves changes of the current user into the users array in localStorage.
function saveCurrentUser() {
  var users = getUsers();
  var index = users.findIndex(function (u) { return u.id === currentUser.id; });
  users[index] = currentUser;
  saveUsers(users);
}

function initProfile() {
  currentUser = requireLogin();
  if (!currentUser) return;
  fillProfile();

  var name = document.getElementById('pName'), email = document.getElementById('pEmail'),
      phone = document.getElementById('pPhone'), regNo = document.getElementById('pRegNo');

  // ---- edit details ----
  document.getElementById('profileForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var isStudent = currentUser.role === 'student';
    var results = [validateName(name), validateEmail(email, true, currentUser.id), validatePhone(phone),
      validateRegNo(regNo, isStudent)];
    if (results.indexOf(false) !== -1) { showToast('Please fix the highlighted fields', 'error'); return; }
    currentUser.name = name.value.trim();
    currentUser.email = email.value.trim().toLowerCase();
    currentUser.phone = phone.value.trim();
    if (isStudent) currentUser.regNo = regNo.value.trim();
    saveCurrentUser(); fillProfile();
    showToast('Profile saved', 'success');
  });

  // ---- profile photo (stored as base64 text, max 300 KB) ----
  document.getElementById('photoInput').addEventListener('change', function () {
    var file = this.files[0];
    if (!file) return;
    if (file.type.indexOf('image/') !== 0) { showToast('Please choose an image file', 'error'); return; }
    if (file.size > 300 * 1024) { showToast('Image must be smaller than 300 KB', 'error'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      currentUser.photo = reader.result;
      saveCurrentUser(); renderAvatar(currentUser);
      showToast('Photo updated', 'success');
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('removePhoto').addEventListener('click', function () {
    currentUser.photo = ''; saveCurrentUser(); renderAvatar(currentUser);
    showToast('Photo removed', 'info');
  });

  // ---- change password ----
  var cur = document.getElementById('curPass'), np = document.getElementById('newPass'), cp = document.getElementById('confirmPass');
  np.addEventListener('input', function () { validatePassword(np); });
  cp.addEventListener('input', function () { validateConfirm(np, cp); });
  document.getElementById('passForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var okCur = validateRequired(cur, 'Current password');
    if (okCur && cur.value !== currentUser.password) okCur = setFieldState(cur, 'Current password is wrong');
    var results = [okCur, validatePassword(np), validateConfirm(np, cp)];
    if (results.indexOf(false) !== -1) { showToast('Password not changed. Check the errors.', 'error'); return; }
    currentUser.password = np.value;
    saveCurrentUser();
    this.reset();
    [cur, np, cp].forEach(function (i) { i.classList.remove('is-valid', 'is-invalid'); });
    showToast('Password changed', 'success');
  });
}
