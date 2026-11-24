/* ===== STATUS.JS | Student B | Feature 6: Status tracking ===== */
var LISTING_STATUSES = ['Pending', 'Approved', 'Rejected', 'Booked', 'Rented'];
var INQUIRY_STATUSES = ['Sent', 'Accepted', 'Rejected', 'Cancelled'];

// Builds a coloured badge. Input: status text. Output: <span> element.
// CSS class is made from the status, e.g. "Booked" -> .badge-booked. "Approved" is shown as "Available".
function statusBadge(status) {
  var span = document.createElement('span');
  span.className = 'badge badge-' + status.toLowerCase();
  span.textContent = status === 'Approved' ? 'Available' : status;
  return span;
}

// Changes the status of one listing and saves it. Output: true if the listing was found.
function setListingStatus(listingId, newStatus) {
  var list = getListings();
  var listing = list.find(function (l) { return l.id === listingId; });
  if (!listing || LISTING_STATUSES.indexOf(newStatus) === -1) return false;
  listing.status = newStatus;
  saveListings(list);
  return true;
}

// Only Approved, Booked and Rented listings are shown to the public (Pending/Rejected are hidden).
function isPubliclyVisible(listing) {
  return ['Approved', 'Booked', 'Rented'].indexOf(listing.status) !== -1;
}

// Counts listings per status. Output: object like {Pending:2, Approved:6, ...}
function countByStatus(listings) {
  var counts = {};
  LISTING_STATUSES.forEach(function (s) { counts[s] = 0; });
  listings.forEach(function (l) { counts[l.status] = (counts[l.status] || 0) + 1; });
  return counts;
}

// Simple timeline for "My Inquiries". Input: inquiry object. Output: <ol> element.
function buildStatusTimeline(inquiry) {
  var steps = [['Inquiry sent', inquiry.createdAt]];
  if (inquiry.status !== 'Sent') steps.push(['Inquiry ' + inquiry.status.toLowerCase(), inquiry.updatedAt]);
  var ol = document.createElement('ol');
  ol.className = 'timeline';
  steps.forEach(function (s) {
    var li = document.createElement('li');
    var strong = document.createElement('strong'); strong.textContent = s[0];
    var small = document.createElement('small'); small.textContent = new Date(s[1]).toLocaleDateString('en-IN');
    li.appendChild(strong); li.appendChild(small); ol.appendChild(li);
  });
  return ol;
}
