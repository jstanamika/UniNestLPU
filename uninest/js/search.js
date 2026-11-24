/* ===== SEARCH.JS | Student B | Feature 4: Search, filter and sort ===== */
var els = {};

// Reads every filter control and returns one object. Output: {text, type, location, ...}
function getFilterValues() {
  var amenities = [];
  document.querySelectorAll('#fAmenities input:checked').forEach(function (cb) { amenities.push(cb.value); });
  return { text: els.text.value.trim().toLowerCase(), type: els.type.value, location: els.location.value,
    gender: els.gender.value, status: els.status.value, sort: els.sort.value,
    min: els.min.value === '' ? 0 : Number(els.min.value), max: els.max.value === '' ? Infinity : Number(els.max.value),
    amenities: amenities };
}

// Returns only the listings that match ALL selected filters, already sorted.
function applyFilters() {
  var f = getFilterValues();
  var visible = getListings().filter(isPubliclyVisible);

  var result = visible.filter(function (l) {
    if (f.text && (l.title + ' ' + l.location + ' ' + l.type).toLowerCase().indexOf(f.text) === -1) return false;
    if (f.type !== 'All' && l.type !== f.type) return false;
    if (f.location !== 'All' && l.location !== f.location) return false;
    if (f.gender !== 'All' && l.gender !== f.gender && l.gender !== 'Any') return false;  // "Any" suits everyone
    if (f.status !== 'All' && l.status !== f.status) return false;
    if (l.rent < f.min || l.rent > f.max) return false;
    // every selected amenity must be present
    return f.amenities.every(function (a) { return l.amenities.indexOf(a) !== -1; });
  });

  result.sort(function (a, b) {
    if (f.sort === 'low') return a.rent - b.rent;
    if (f.sort === 'high') return b.rent - a.rent;
    if (f.sort === 'near') return a.distanceKm - b.distanceKm;
    return new Date(b.createdAt) - new Date(a.createdAt);   // newest first
  });
  return { result: result, total: visible.length };
}

// Draws the cards, the live count and the "no results" message.
function renderListings() {
  var out = applyFilters();
  var grid = document.getElementById('listingGrid');
  grid.innerHTML = '';
  document.getElementById('resultCount').textContent = 'Showing ' + out.result.length + ' of ' + out.total + ' listings';
  var rangeBad = Number(els.min.value) > 0 && els.max.value !== '' && Number(els.min.value) > Number(els.max.value);
  document.getElementById('rangeError').textContent = rangeBad ? 'Minimum rent is higher than maximum rent' : '';

  if (out.result.length === 0) {
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>No listings match these filters</h3><p>Try a wider rent range or remove an amenity.</p></div>';
    return;
  }
  out.result.forEach(function (l) { grid.appendChild(buildListingCard(l)); });
}

// Puts every control back to its default and shows all listings again.
function resetFilters() {
  document.getElementById('filterForm').reset();
  renderListings();
}

function initSearch() {
  els = { text: document.getElementById('fText'), type: document.getElementById('fType'), location: document.getElementById('fLocation'),
    gender: document.getElementById('fGender'), status: document.getElementById('fStatus'), sort: document.getElementById('fSort'),
    min: document.getElementById('fMin'), max: document.getElementById('fMax') };
  LOCATIONS.forEach(function (l) { els.location.add(new Option(l, l)); });
  var q = new URLSearchParams(window.location.search).get('q');   // search typed on the home page
  if (q) els.text.value = q;
  var box = document.getElementById('fAmenities');
  AMENITIES.forEach(function (a) {
    var label = document.createElement('label');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = a;
    label.appendChild(cb); label.appendChild(document.createTextNode(a)); box.appendChild(label);
  });
  // live results: re-run the filters whenever anything changes
  document.getElementById('filterForm').addEventListener('input', renderListings);
  document.getElementById('filterForm').addEventListener('change', renderListings);
  document.getElementById('filterForm').addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('resetBtn').addEventListener('click', resetFilters);
  renderListings();
}
