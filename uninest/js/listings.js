/* ===== LISTINGS.JS | Student B | Feature 3: CRUD operations for listings ===== */
var AMENITIES = ['WiFi', 'Food', 'AC', 'Laundry', 'Parking'];
var LOCATIONS = ['Law Gate', 'Chaheru', 'Phagwara', 'Jalandhar Highway'];
var IMAGES = ['🏠', '🏢', '🛏️', '🏫', '🌿', '🛋️', '📚', '🌅'];

// ---------- READ ----------
function getListingById(id) { return getListings().find(function (l) { return l.id === id; }) || null; }
function getUserName(userId) {
  var u = getUsers().find(function (x) { return x.id === userId; });
  return u ? u.name : 'Unknown';
}
function formatRent(rent) { return '₹' + Number(rent).toLocaleString('en-IN'); }

// ---------- CREATE ----------
// Adds a new listing with status "Pending" (waits for admin approval). Output: the new listing.
function createListing(data) {
  var list = getListings();
  data.id = newId('l');
  data.status = 'Pending';
  data.createdAt = new Date().toISOString();
  list.push(data);
  saveListings(list);
  return data;
}

// ---------- UPDATE ----------
// Changes fields of one listing. An edited Approved/Rejected listing goes back to Pending for re-approval.
function updateListing(id, changes) {
  var list = getListings();
  var index = list.findIndex(function (l) { return l.id === id; });
  if (index === -1) return false;
  var oldStatus = list[index].status;
  list[index] = Object.assign({}, list[index], changes);
  if (oldStatus === 'Approved' || oldStatus === 'Rejected') list[index].status = 'Pending';
  else list[index].status = oldStatus;
  saveListings(list);
  return true;
}

// ---------- DELETE ----------
// Removes the listing AND its inquiries and favourites, so no broken data is left behind.
function deleteListing(id) {
  saveListings(getListings().filter(function (l) { return l.id !== id; }));
  saveInquiries(getInquiries().filter(function (i) { return i.listingId !== id; }));
  saveFavourites(getFavourites().filter(function (f) { return f.listingId !== id; }));
}

// ---------- favourites (students) ----------
function isFavourite(userId, listingId) {
  return getFavourites().some(function (f) { return f.userId === userId && f.listingId === listingId; });
}
// Adds or removes a favourite. Output: true (now saved), false (removed) or null (not allowed).
function toggleFavourite(listingId) {
  var user = getCurrentUser();
  if (!user || user.role !== 'student') { showToast('Log in as a student to save listings', 'info'); return null; }
  var favs = getFavourites();
  var saved = isFavourite(user.id, listingId);
  if (saved) favs = favs.filter(function (f) { return !(f.userId === user.id && f.listingId === listingId); });
  else favs.push({ userId: user.id, listingId: listingId });
  saveFavourites(favs);
  return !saved;
}

// ---------- card used on listings page ----------
// Builds one listing card with DOM methods (textContent = safe from HTML injection).
function buildListingCard(listing) {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  var card = el('article', 'listing-card');
  var banner = el('div', 'listing-banner', listing.image);
  banner.appendChild(statusBadge(listing.status));

  var user = getCurrentUser();
  if (user && user.role === 'student') {
    var fav = el('button', 'fav-btn');
    fav.type = 'button';
    var paint = function () {
      var on = isFavourite(user.id, listing.id);
      fav.textContent = on ? '♥' : '♡';
      fav.setAttribute('aria-pressed', on);
      fav.setAttribute('aria-label', (on ? 'Remove from' : 'Add to') + ' favourites: ' + listing.title);
    };
    fav.addEventListener('click', function () { toggleFavourite(listing.id); paint(); });
    paint();
    banner.appendChild(fav);
  }

  var body = el('div', 'listing-body');
  body.appendChild(el('h3', '', listing.title));
  body.appendChild(el('p', 'muted', listing.type + ' | ' + listing.location + ' | ' + listing.distanceKm + ' km from LPU'));
  var price = el('p', 'price', formatRent(listing.rent));
  price.appendChild(el('small', '', ' /month'));
  body.appendChild(price);
  var chips = el('div', 'chips');
  chips.appendChild(el('span', 'chip', listing.gender === 'Any' ? 'Any gender' : listing.gender + ' only'));
  listing.amenities.forEach(function (a) { chips.appendChild(el('span', 'chip', a)); });
  body.appendChild(chips);
  var link = el('a', 'btn btn-sm', 'View details');
  link.href = 'listing-details.html?id=' + encodeURIComponent(listing.id);
  body.appendChild(link);

  card.appendChild(banner); card.appendChild(body);
  return card;
}

// ---------- listing details page ----------
function initListingDetails() {
  var box = document.getElementById('detailBox');
  var id = new URLSearchParams(window.location.search).get('id');
  var listing = id ? getListingById(id) : null;
  var user = getCurrentUser();
  var allowed = listing && (isPubliclyVisible(listing) || (user && (user.role === 'admin' || user.id === listing.ownerId)));
  if (!allowed) {
    box.innerHTML = '<div class="empty"><h2>Listing not available</h2><p>It may have been removed or is still waiting for approval.</p><p><a href="listings.html">Back to listings</a></p></div>';
    return;
  }
  document.title = listing.title + ' | UniNest LPU';
  var hero = document.getElementById('dHero'); hero.textContent = listing.image;
  document.getElementById('dTitle').textContent = listing.title;
  var badgeBox = document.getElementById('dBadge'); badgeBox.innerHTML = ''; badgeBox.appendChild(statusBadge(listing.status));
  document.getElementById('dPrice').textContent = formatRent(listing.rent) + ' / month';
  document.getElementById('dDesc').textContent = listing.description;
  document.getElementById('dType').textContent = listing.type;
  document.getElementById('dLocation').textContent = listing.location;
  document.getElementById('dDistance').textContent = listing.distanceKm + ' km from LPU';
  document.getElementById('dGender').textContent = listing.gender === 'Any' ? 'Any gender' : listing.gender + ' only';
  document.getElementById('dOwner').textContent = getUserName(listing.ownerId);
  // Contact number is shown only to logged-in users (protects the owner from spam)
  document.getElementById('dContact').textContent = user ? listing.contact : 'Log in to see the contact number';
  var chips = document.getElementById('dAmenities'); chips.innerHTML = '';
  if (listing.amenities.length === 0) chips.textContent = 'No amenities listed';
  listing.amenities.forEach(function (a) {
    var c = document.createElement('span'); c.className = 'chip'; c.textContent = a; chips.appendChild(c);
  });
  // FEATURE 5 (Student C) adds the inquiry form inside #inquiryArea using this listing.
  window.currentListing = listing;
}

// ---------- add / edit listing page + "My listings" table ----------
function validateListingTitle(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Title is required');
  if (v.length < 5 || v.length > 60) return setFieldState(input, 'Title must be 5 to 60 characters');
  return setFieldState(input, '');
}
function validateListingDesc(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Description is required');
  if (v.length < 20) return setFieldState(input, 'Write at least 20 characters so students know what to expect');
  return setFieldState(input, '');
}

function initAddListing() {
  var user = requireLogin(['landlord']);
  if (!user) return;
  var f = { title: document.getElementById('lTitle'), type: document.getElementById('lType'), rent: document.getElementById('lRent'),
    location: document.getElementById('lLocation'), distance: document.getElementById('lDistance'), gender: document.getElementById('lGender'),
    desc: document.getElementById('lDesc'), image: document.getElementById('lImage'), contact: document.getElementById('lContact') };
  var form = document.getElementById('listingForm');
  var editId = new URLSearchParams(window.location.search).get('id');

  // fill dropdowns and checkboxes from the arrays above
  LOCATIONS.forEach(function (l) { f.location.add(new Option(l, l)); });
  IMAGES.forEach(function (i) { f.image.add(new Option(i, i)); });
  var amenityBox = document.getElementById('amenityBox');
  AMENITIES.forEach(function (a) {
    var label = document.createElement('label');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = a;
    label.appendChild(cb); label.appendChild(document.createTextNode(a)); amenityBox.appendChild(label);
  });
  f.contact.value = user.phone;

  // edit mode: load the listing (only the owner can edit it)
  if (editId) {
    var existing = getListingById(editId);
    if (!existing || existing.ownerId !== user.id) { showToast('You can only edit your own listings', 'error'); }
    else {
      document.getElementById('formTitle').textContent = 'Edit listing';
      document.getElementById('saveBtn').textContent = 'Save changes';
      f.title.value = existing.title; f.type.value = existing.type; f.rent.value = existing.rent;
      f.location.value = existing.location; f.distance.value = existing.distanceKm; f.gender.value = existing.gender;
      f.desc.value = existing.description; f.image.value = existing.image; f.contact.value = existing.contact;
      amenityBox.querySelectorAll('input').forEach(function (cb) { cb.checked = existing.amenities.indexOf(cb.value) !== -1; });
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var results = [validateListingTitle(f.title), validateRequired(f.type, 'Type'), validatePositiveNumber(f.rent, 'Rent'),
      validateRequired(f.location, 'Location'), validatePositiveNumber(f.distance, 'Distance'),
      validateListingDesc(f.desc), validatePhone(f.contact)];
    if (results.indexOf(false) !== -1) { showToast('Please fix the highlighted fields', 'error'); return; }

    var checked = [];
    amenityBox.querySelectorAll('input:checked').forEach(function (cb) { checked.push(cb.value); });
    var data = { ownerId: user.id, title: f.title.value.trim(), type: f.type.value, rent: Number(f.rent.value),
      location: f.location.value, distanceKm: Number(f.distance.value), gender: f.gender.value, amenities: checked,
      description: f.desc.value.trim(), image: f.image.value, contact: f.contact.value.trim() };

    if (editId && getListingById(editId) && getListingById(editId).ownerId === user.id) {
      updateListing(editId, data);
      showToast('Listing updated. It will be reviewed again if it was already approved.', 'success');
      setTimeout(function () { window.location.href = 'add-listing.html'; }, 1200);
    } else {
      createListing(data);
      showToast('Listing submitted. It is visible after the admin approves it.', 'success');
      form.reset(); f.contact.value = user.phone;
      form.querySelectorAll('.is-valid,.is-invalid').forEach(function (i) { i.classList.remove('is-valid', 'is-invalid'); });
      renderMyListings(user);
    }
  });
  renderMyListings(user);
}

// Shows the landlord's own listings in a table with Edit, status change and Delete.
function renderMyListings(user) {
  var body = document.getElementById('myListingsBody');
  var mine = getListings().filter(function (l) { return l.ownerId === user.id; });
  body.innerHTML = '';
  document.getElementById('myEmpty').classList.toggle('hidden', mine.length > 0);
  document.getElementById('myTable').classList.toggle('hidden', mine.length === 0);

  mine.forEach(function (l) {
    var tr = document.createElement('tr');
    [l.title, l.type, formatRent(l.rent)].forEach(function (text) {
      var td = document.createElement('td'); td.textContent = text; tr.appendChild(td);
    });
    var tdStatus = document.createElement('td'); tdStatus.appendChild(statusBadge(l.status)); tr.appendChild(tdStatus);

    var tdAct = document.createElement('td'); var row = document.createElement('div'); row.className = 'row-actions';
    var edit = document.createElement('a'); edit.className = 'btn btn-sm btn-outline'; edit.textContent = 'Edit';
    edit.href = 'add-listing.html?id=' + encodeURIComponent(l.id); row.appendChild(edit);

    // Once approved, the landlord can mark the property Available / Booked / Rented
    if (['Approved', 'Booked', 'Rented'].indexOf(l.status) !== -1) {
      var sel = document.createElement('select'); sel.setAttribute('aria-label', 'Change status of ' + l.title);
      [['Approved', 'Available'], ['Booked', 'Booked'], ['Rented', 'Rented']].forEach(function (o) { sel.add(new Option(o[1], o[0])); });
      sel.value = l.status;
      sel.addEventListener('change', function () { setListingStatus(l.id, sel.value); showToast('Status updated', 'success'); renderMyListings(user); });
      row.appendChild(sel);
    }
    var del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn-sm btn-danger'; del.textContent = 'Delete';
    del.addEventListener('click', function () {
      confirmBox('Delete "' + l.title + '"? Its inquiries will be deleted too.', function () {
        deleteListing(l.id); showToast('Listing deleted', 'success'); renderMyListings(user);
      });
    });
    row.appendChild(del); tdAct.appendChild(row); tr.appendChild(tdAct);
    body.appendChild(tr);
  });
}
