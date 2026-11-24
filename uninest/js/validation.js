/* ===== VALIDATION.JS | Student A | Feature 7: Validation ===== */
// Regular expressions (regex) used for the rules
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var NAME_RE = /^[A-Za-z][A-Za-z .]{1,49}$/;      // letters, space, dot; 2-50 chars
var PHONE_RE = /^[6-9]\d{9}$/;                   // Indian mobile: 10 digits starting 6-9
var REG_RE = /^\d{8}$/;                          // LPU registration number: 8 digits
var PASS_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;   // min 8 chars, at least 1 letter + 1 digit

// Paints a field red (with message) or green. Input: input element, message ('' = valid).
// Output: true if valid, false if invalid.
function setFieldState(input, message) {
  var err = input.closest('.form-group').querySelector('.error-msg');
  if (message) {
    input.classList.add('is-invalid'); input.classList.remove('is-valid');
    input.setAttribute('aria-invalid', 'true');
    err.textContent = message;
    return false;
  }
  input.classList.remove('is-invalid'); input.classList.add('is-valid');
  input.setAttribute('aria-invalid', 'false');
  err.textContent = '';
  return true;
}

function validateRequired(input, label) {
  if (!input.value.trim()) return setFieldState(input, label + ' is required');
  return setFieldState(input, '');
}
function validateName(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Name is required');
  if (!NAME_RE.test(v)) return setFieldState(input, 'Use letters only (2 to 50 characters)');
  return setFieldState(input, '');
}
// checkDuplicate = true on registration; ignoreId = current user's id on profile edit.
function validateEmail(input, checkDuplicate, ignoreId) {
  var v = input.value.trim().toLowerCase();
  if (!v) return setFieldState(input, 'Email is required');
  if (!EMAIL_RE.test(v)) return setFieldState(input, 'Enter a valid email, like name@example.com');
  if (checkDuplicate) {
    var taken = getUsers().some(function (u) { return u.email.toLowerCase() === v && u.id !== ignoreId; });
    if (taken) return setFieldState(input, 'This email is already registered');
  }
  return setFieldState(input, '');
}
function validatePhone(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Mobile number is required');
  if (!PHONE_RE.test(v)) return setFieldState(input, 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9');
  return setFieldState(input, '');
}
// required = true for students. Landlords may leave it empty.
function validateRegNo(input, required) {
  var v = input.value.trim();
  if (!v) return required ? setFieldState(input, 'LPU registration number is required') : setFieldState(input, '');
  if (!REG_RE.test(v)) return setFieldState(input, 'Registration number must be exactly 8 digits');
  return setFieldState(input, '');
}
function validatePassword(input) {
  var v = input.value;
  if (!v) return setFieldState(input, 'Password is required');
  if (!PASS_RE.test(v)) return setFieldState(input, 'Use at least 8 characters with a letter and a number');
  return setFieldState(input, '');
}
function validateConfirm(passInput, confirmInput) {
  if (!confirmInput.value) return setFieldState(confirmInput, 'Please confirm your password');
  if (confirmInput.value !== passInput.value) return setFieldState(confirmInput, 'Passwords do not match');
  return setFieldState(confirmInput, '');
}
// Used by Student B's listing form (rent must be a positive number)
function validatePositiveNumber(input, label) {
  var n = Number(input.value);
  if (!input.value.trim()) return setFieldState(input, label + ' is required');
  if (isNaN(n) || n <= 0) return setFieldState(input, label + ' must be a number greater than 0');
  return setFieldState(input, '');
}
