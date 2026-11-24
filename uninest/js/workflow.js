/* ===== WORKFLOW.JS | Student C | Feature 5: Inquiry / visit request workflow =====
   Landlord posts listing -> Admin approves -> Student sends inquiry -> Landlord accepts/rejects -> Student sees result */

function getActiveInquiry(studentId, listingId) {
  return getInquiries().find(function (i) {
    return i.studentId === studentId && i.listingId === listingId && (i.status === 'Sent' || i.status === 'Accepted');
  }) || null;
}

// Saves a new inquiry with status "Sent". Output: the new inquiry object.
function createInquiry(listing, student, message, visitDate) {
  var list = getInquiries();
  var now = new Date().toISOString();
  var inquiry = { id: newId('i'), listingId: listing.id, studentId: student.id, ownerId: listing.ownerId,
    message: message, visitDate: visitDate, status: 'Sent', createdAt: now, updatedAt: now };
  list.push(inquiry);
  saveInquiries(list);
  return inquiry;
}

// Moves an inquiry from "Sent" to Accepted / Rejected / Cancelled. A reply can only be given once.
function changeInquiryStatus(id, newStatus) {
  var list = getInquiries();
  var inquiry = list.find(function (i) { return i.id === id; });
  if (!inquiry || inquiry.status !== 'Sent' || INQUIRY_STATUSES.indexOf(newStatus) === -1) return false;
  inquiry.status = newStatus;
  inquiry.updatedAt = new Date().toISOString();
  saveInquiries(list);
  return true;
}

function validateInquiryMessage(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Write a short message for the landlord');
  if (v.length < 10 || v.length > 300) return setFieldState(input, 'Message must be 10 to 300 characters');
  return setFieldState(input, '');
}
function validateVisitDate(input) {
  if (!input.value) return setFieldState(input, 'Choose a visit date');
  if (input.value < new Date().toISOString().slice(0, 10)) return setFieldState(input, 'Visit date cannot be in the past');
  return setFieldState(input, '');
}

// ---------- inquiry box on listing-details.html ----------
function initInquiryBox() {
  var area = document.getElementById('inquiryArea');
  var listing = window.currentListing;
  if (!area) return;
  if (!listing) { area.classList.add('hidden'); return; }
  var user = getCurrentUser();
  area.innerHTML = '';
  area.appendChild(makeEl('h2', '', 'Interested?'));
  function note(text) { var p = makeEl('p', 'muted', text); p.style.margin = '8px 0'; area.appendChild(p); }

  if (!user) {
    note('Log in as a student to send an inquiry or request a visit.');
    var go = makeEl('a', 'btn', 'Log in'); go.href = 'login.html'; area.appendChild(go); return;
  }
  if (user.role !== 'student') { note('Only students can send inquiries. You are logged in as ' + user.role + '.'); return; }
  if (listing.status !== 'Approved') { note('This property is ' + listing.status.toLowerCase() + ' and is not taking new inquiries.'); return; }

  var active = getActiveInquiry(user.id, listing.id);
  if (active) {   // one active inquiry per listing
    note('You already sent an inquiry for this listing.');
    area.appendChild(statusBadge(active.status));
    area.appendChild(buildStatusTimeline(active));
    if (active.status === 'Sent') {
      var cancel = makeEl('button', 'btn btn-sm btn-outline', 'Cancel inquiry'); cancel.type = 'button';
      cancel.addEventListener('click', function () { changeInquiryStatus(active.id, 'Cancelled'); showToast('Inquiry cancelled', 'info'); initInquiryBox(); });
      area.appendChild(cancel);
    }
    return;
  }

  var form = document.createElement('form'); form.noValidate = true;
  form.innerHTML = '<div class="form-group"><label for="iMessage">Message</label><textarea id="iMessage" rows="3"></textarea><div class="error-msg" aria-live="polite"></div></div>' +
    '<div class="form-group"><label for="iDate">Preferred visit date</label><input type="date" id="iDate"><div class="error-msg" aria-live="polite"></div></div>' +
    '<button class="btn btn-block" type="submit">Send inquiry</button>';
  area.appendChild(form);
  var msg = document.getElementById('iMessage'), date = document.getElementById('iDate');
  date.min = new Date().toISOString().slice(0, 10);
  msg.addEventListener('input', function () { validateInquiryMessage(msg); });
  date.addEventListener('change', function () { validateVisitDate(date); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!(validateInquiryMessage(msg) & validateVisitDate(date))) { showToast('Please fix the highlighted fields', 'error'); return; }
    createInquiry(listing, user, msg.value.trim(), date.value);
    showToast('Inquiry sent to the landlord', 'success');
    initInquiryBox();
  });
}

// ---------- my-inquiries.html (student = sent, landlord = received) ----------
function initMyInquiries() {
  var user = requireLogin(['student', 'landlord']);
  if (!user) return;
  var isOwner = user.role === 'landlord';
  document.getElementById('pageTitle').textContent = isOwner ? 'Inquiries received' : 'My inquiries';
  var filter = document.getElementById('iFilter');
  INQUIRY_STATUSES.forEach(function (s) { filter.add(new Option(s, s)); });
  filter.addEventListener('change', draw);

  function draw() {
    var box = document.getElementById('inquiryList');
    box.innerHTML = '';
    var list = getInquiries().filter(function (i) {
      var mine = isOwner ? i.ownerId === user.id : i.studentId === user.id;
      return mine && (filter.value === 'All' || i.status === filter.value);
    }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });

    if (list.length === 0) {
      box.appendChild(makeEl('div', 'empty', isOwner ? 'No inquiries yet. They appear here when students contact you.' : 'No inquiries yet. Browse listings and send one.'));
      return;
    }
    list.forEach(function (i) {
      var listing = getListingById(i.listingId);
      var card = makeEl('article', 'card');
      var head = makeEl('div', 'row-actions'); head.style.justifyContent = 'space-between';
      var title;
      if (listing) { title = makeEl('a', '', listing.title); title.href = 'listing-details.html?id=' + encodeURIComponent(listing.id); }
      else title = makeEl('span', '', 'Listing removed');
      var h = makeEl('h3'); h.appendChild(title); head.appendChild(h); head.appendChild(statusBadge(i.status));
      card.appendChild(head);
      if (isOwner) {
        var s = getUsers().find(function (u) { return u.id === i.studentId; });
        card.appendChild(makeEl('p', 'muted', 'From ' + (s ? s.name + ' | ' + s.phone : 'Unknown student')));
      } else card.appendChild(makeEl('p', 'muted', 'Landlord: ' + getUserName(i.ownerId)));
      card.appendChild(makeEl('p', '', '"' + i.message + '"'));
      card.appendChild(makeEl('p', 'muted', 'Preferred visit: ' + new Date(i.visitDate).toLocaleDateString('en-IN')));
      card.appendChild(buildStatusTimeline(i));

      if (i.status === 'Sent') {
        var row = makeEl('div', 'row-actions'); row.style.marginTop = '10px';
        function act(label, cls, status, toast) {
          var b = makeEl('button', 'btn btn-sm ' + cls, label); b.type = 'button';
          b.addEventListener('click', function () { changeInquiryStatus(i.id, status); showToast(toast, 'success'); draw(); });
          row.appendChild(b);
        }
        if (isOwner) { act('Accept', '', 'Accepted', 'Inquiry accepted'); act('Reject', 'btn-outline', 'Rejected', 'Inquiry rejected'); }
        else act('Cancel inquiry', 'btn-outline', 'Cancelled', 'Inquiry cancelled');
        card.appendChild(row);
      }
      box.appendChild(card);
    });
  }
  draw();
}
