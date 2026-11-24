/* ===== DASHBOARD.JS | Student C | Feature 9: Dashboard and reporting (+ home page stats) ===== */
var STATUS_COLOURS = { Pending: 'var(--warning)', Approved: 'var(--success)', Rejected: 'var(--danger)', Booked: 'var(--info)', Rented: 'var(--muted)',
  Sent: 'var(--info)', Accepted: 'var(--success)', Cancelled: 'var(--muted)' };

function statCard(label, value) {
  var d = makeEl('div', 'stat');
  d.appendChild(makeEl('strong', '', String(value))); d.appendChild(makeEl('span', '', label));
  return d;
}

// Bar chart made of divs. counts = {label: number}. Bar width = value / biggest value.
function buildBarChart(title, counts) {
  var box = makeEl('section', 'card'); box.appendChild(makeEl('h2', '', title));
  var max = Math.max.apply(null, Object.keys(counts).map(function (k) { return counts[k]; }).concat([1]));
  Object.keys(counts).forEach(function (label) {
    var row = makeEl('div', 'bar-row');
    row.appendChild(makeEl('span', '', label));
    var track = makeEl('div', 'bar-track'), bar = makeEl('div', 'bar');
    bar.style.width = (counts[label] / max * 100) + '%';
    bar.style.background = STATUS_COLOURS[label] || 'var(--primary)';
    track.appendChild(bar); row.appendChild(track); row.appendChild(makeEl('b', '', String(counts[label])));
    box.appendChild(row);
  });
  return box;
}

// Donut chart using CSS conic-gradient. Each slice = its share of the total, as a percentage.
function buildDonut(title, counts) {
  var box = makeEl('section', 'card'); box.appendChild(makeEl('h2', '', title));
  var labels = Object.keys(counts);
  var total = labels.reduce(function (sum, k) { return sum + counts[k]; }, 0);
  var parts = [], start = 0;
  labels.forEach(function (k) {
    var end = start + (total ? counts[k] / total * 100 : 0);
    parts.push((STATUS_COLOURS[k] || 'var(--primary)') + ' ' + start + '% ' + end + '%');
    start = end;
  });
  var donut = makeEl('div', 'donut');
  donut.style.background = total ? 'conic-gradient(' + parts.join(',') + ')' : 'var(--border)';
  donut.setAttribute('role', 'img'); donut.setAttribute('aria-label', title);
  var legend = makeEl('ul', 'legend');
  labels.forEach(function (k) {
    var li = makeEl('li'); var sw = makeEl('i'); sw.style.background = STATUS_COLOURS[k] || 'var(--primary)';
    li.appendChild(sw); li.appendChild(document.createTextNode(k + ': ' + counts[k])); legend.appendChild(li);
  });
  var wrap = makeEl('div', 'donut-wrap'); wrap.appendChild(donut); wrap.appendChild(legend); box.appendChild(wrap);
  return box;
}

// Counts how many inquiries have each status. Uses reduce().
function inquiryCounts(list) {
  return INQUIRY_STATUSES.reduce(function (acc, s) {
    acc[s] = list.filter(function (i) { return i.status === s; }).length; return acc;
  }, {});
}

function initDashboard() {
  var user = requireLogin();
  if (!user) return;
  document.getElementById('dashTitle').textContent = 'Welcome, ' + user.name.split(' ')[0];
  var stats = document.getElementById('statGrid'), charts = document.getElementById('chartArea'), tools = document.getElementById('dashTools');
  var listings = getListings(), inquiries = getInquiries();

  if (user.role === 'admin') {
    var types = { PG: 0, Flat: 0, Hostel: 0, Room: 0 };
    listings.forEach(function (l) { types[l.type]++; });
    stats.appendChild(statCard('Total users', getUsers().length));
    stats.appendChild(statCard('Total listings', listings.length));
    stats.appendChild(statCard('Pending approvals', listings.filter(function (l) { return l.status === 'Pending'; }).length));
    stats.appendChild(statCard('Total inquiries', inquiries.length));
    charts.appendChild(buildBarChart('Listings by type', types));
    charts.appendChild(buildDonut('Listings by status', countByStatus(listings)));
    var dl = makeEl('button', 'btn', 'Download report (CSV)'); dl.type = 'button'; dl.addEventListener('click', downloadReport);
    tools.appendChild(dl);
  } else if (user.role === 'landlord') {
    var mine = listings.filter(function (l) { return l.ownerId === user.id; });
    var got = inquiries.filter(function (i) { return i.ownerId === user.id; });
    stats.appendChild(statCard('My listings', mine.length));
    stats.appendChild(statCard('Inquiries received', got.length));
    stats.appendChild(statCard('Waiting for my reply', got.filter(function (i) { return i.status === 'Sent'; }).length));
    stats.appendChild(statCard('Accepted', got.filter(function (i) { return i.status === 'Accepted'; }).length));
    charts.appendChild(buildDonut('My listings by status', countByStatus(mine)));
    charts.appendChild(buildBarChart('Inquiries by status', inquiryCounts(got)));
  } else {
    var sent = inquiries.filter(function (i) { return i.studentId === user.id; });
    var favs = getFavourites().filter(function (f) { return f.userId === user.id; });
    stats.appendChild(statCard('Saved listings', favs.length));
    stats.appendChild(statCard('Inquiries sent', sent.length));
    stats.appendChild(statCard('Accepted', sent.filter(function (i) { return i.status === 'Accepted'; }).length));
    stats.appendChild(statCard('Waiting for reply', sent.filter(function (i) { return i.status === 'Sent'; }).length));
    charts.appendChild(buildBarChart('My inquiries by status', inquiryCounts(sent)));
    var box = makeEl('section', 'card'); box.appendChild(makeEl('h2', '', 'Saved listings'));
    if (favs.length === 0) box.appendChild(makeEl('p', 'muted', 'Tap the heart on a listing to save it here.'));
    favs.forEach(function (f) {
      var l = getListingById(f.listingId); if (!l) return;
      var p = makeEl('p'); var a = makeEl('a', '', l.image + ' ' + l.title); a.href = 'listing-details.html?id=' + encodeURIComponent(l.id);
      p.appendChild(a); box.appendChild(p);
    });
    charts.appendChild(box);
  }
}

// ---------- CSV report (admin) ----------
// Wraps a value in quotes. A leading = + - @ is neutralised so Excel cannot run it as a formula.
function csvCell(value) {
  var text = String(value);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
function downloadReport() {
  var listings = getListings();
  var lines = ['UniNest LPU report', 'Generated,' + csvCell(new Date().toLocaleString('en-IN')), '',
    'Total users,' + getUsers().length, 'Total listings,' + listings.length, 'Total inquiries,' + getInquiries().length, '',
    'ID,Title,Type,Rent,Location,Status,Landlord'];
  listings.forEach(function (l) {
    lines.push([l.id, l.title, l.type, l.rent, l.location, l.status, getUserName(l.ownerId)].map(csvCell).join(','));
  });
  var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'uninest-report.csv';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(a.href);
  showToast('Report downloaded', 'success');
}

// ---------- home page: live numbers + 3 newest available listings ----------
function initHome() {
  var open = getListings().filter(function (l) { return l.status === 'Approved'; });
  var users = getUsers();
  var s = document.getElementById('homeStats');
  s.appendChild(statCard('Available listings', open.length));
  s.appendChild(statCard('Landlords', users.filter(function (u) { return u.role === 'landlord'; }).length));
  s.appendChild(statCard('Students', users.filter(function (u) { return u.role === 'student'; }).length));
  open.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 3).forEach(function (l) {
    document.getElementById('featuredGrid').appendChild(buildListingCard(l));
  });
  document.getElementById('homeSearch').addEventListener('submit', function (e) {
    e.preventDefault();
    window.location.href = 'listings.html?q=' + encodeURIComponent(document.getElementById('homeQ').value.trim());
  });
}
