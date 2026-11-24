/* ===== ADMIN.JS | Student C | Feature 8: Admin controls ===== */

// Builds a table. headers = array of text, rows = array of arrays (each cell = text or element).
function buildTable(headers, rows) {
  var wrap = makeEl('div', 'table-wrap'), table = makeEl('table');
  var thead = makeEl('thead'), tr = makeEl('tr');
  headers.forEach(function (h) { tr.appendChild(makeEl('th', '', h)); });
  thead.appendChild(tr); table.appendChild(thead);
  var tbody = makeEl('tbody');
  rows.forEach(function (cells) {
    var row = makeEl('tr');
    cells.forEach(function (c) {
      var td = makeEl('td');
      if (typeof c === 'string' || typeof c === 'number') td.textContent = c; else td.appendChild(c);
      row.appendChild(td);
    });
    tbody.appendChild(row);
  });
  table.appendChild(tbody); wrap.appendChild(table);
  return wrap;
}
function actionBtn(label, cls, onClick) {
  var b = makeEl('button', 'btn btn-sm ' + cls, label); b.type = 'button'; b.addEventListener('click', onClick); return b;
}

// Deletes a user AND everything connected to them (listings, inquiries, favourites).
function deleteUser(userId) {
  getListings().filter(function (l) { return l.ownerId === userId; }).forEach(function (l) { deleteListing(l.id); });
  saveInquiries(getInquiries().filter(function (i) { return i.studentId !== userId && i.ownerId !== userId; }));
  saveFavourites(getFavourites().filter(function (f) { return f.userId !== userId; }));
  saveUsers(getUsers().filter(function (u) { return u.id !== userId; }));
}
// Blocks or unblocks a user. A blocked user cannot log in and is logged out on the next page.
function toggleBlockUser(userId) {
  var users = getUsers();
  var u = users.find(function (x) { return x.id === userId; });
  if (!u || u.role === 'admin') return;
  u.status = u.status === 'active' ? 'blocked' : 'active';
  saveUsers(users);
}

function renderAdmin() {
  // ----- listings panel -----
  var lp = document.getElementById('panel-listings'); lp.innerHTML = '';
  var lrows = getListings().map(function (l) {
    var acts = makeEl('div', 'row-actions');
    if (l.status === 'Pending' || l.status === 'Rejected')
      acts.appendChild(actionBtn('Approve', '', function () { setListingStatus(l.id, 'Approved'); showToast('Listing approved', 'success'); renderAdmin(); }));
    if (l.status === 'Pending' || l.status === 'Approved')
      acts.appendChild(actionBtn('Reject', 'btn-outline', function () { setListingStatus(l.id, 'Rejected'); showToast('Listing rejected', 'info'); renderAdmin(); }));
    acts.appendChild(actionBtn('Delete', 'btn-danger', function () {
      confirmBox('Delete "' + l.title + '" and its inquiries?', function () { deleteListing(l.id); showToast('Listing deleted', 'success'); renderAdmin(); });
    }));
    return [l.title, getUserName(l.ownerId), formatRent(l.rent), statusBadge(l.status), acts];
  });
  lp.appendChild(buildTable(['Title', 'Landlord', 'Rent', 'Status', 'Actions'], lrows));

  // ----- users panel -----
  var up = document.getElementById('panel-users'); up.innerHTML = '';
  var urows = getUsers().map(function (u) {
    var acts = makeEl('div', 'row-actions');
    if (u.role !== 'admin') {
      acts.appendChild(actionBtn(u.status === 'active' ? 'Block' : 'Unblock', 'btn-outline', function () {
        toggleBlockUser(u.id); showToast('User ' + (u.status === 'active' ? 'unblocked' : 'blocked'), 'success'); renderAdmin();
      }));
      acts.appendChild(actionBtn('Delete', 'btn-danger', function () {
        confirmBox('Delete ' + u.name + ' and all their listings and inquiries?', function () { deleteUser(u.id); showToast('User deleted', 'success'); renderAdmin(); });
      }));
    } else acts.textContent = 'Protected';
    var st = makeEl('span', 'badge ' + (u.status === 'active' ? 'badge-approved' : 'badge-rejected'), u.status);
    return [u.name, u.email, u.role, st, acts];
  });
  up.appendChild(buildTable(['Name', 'Email', 'Role', 'Account', 'Actions'], urows));

  // ----- inquiries panel (read only) -----
  var ip = document.getElementById('panel-inquiries'); ip.innerHTML = '';
  var irows = getInquiries().map(function (i) {
    var l = getListingById(i.listingId);
    return [l ? l.title : 'Removed listing', getUserName(i.studentId), getUserName(i.ownerId),
      new Date(i.visitDate).toLocaleDateString('en-IN'), statusBadge(i.status)];
  });
  ip.appendChild(irows.length ? buildTable(['Listing', 'Student', 'Landlord', 'Visit date', 'Status'], irows) : makeEl('div', 'empty', 'No inquiries yet.'));
}

function initAdmin() {
  if (!requireLogin(['admin'])) return;       // non-admins are sent to the login page
  var tabs = document.querySelectorAll('[data-tab]');
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) { b.classList.toggle('btn-outline', b !== btn); b.setAttribute('aria-selected', b === btn); });
      ['listings', 'users', 'inquiries'].forEach(function (name) {
        document.getElementById('panel-' + name).classList.toggle('hidden', name !== btn.dataset.tab);
      });
    });
  });
  renderAdmin();
}
