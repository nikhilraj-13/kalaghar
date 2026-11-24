const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const PIN_RE = /^[1-9]\d{5}$/;

export function validateAuth({ mode, name, email, password }) {
  const next = {};
  if (mode === 'register' && name.trim().length < 2) {
    next.name = 'Name must be at least 2 characters.';
  }
  if (!EMAIL_RE.test(email.trim())) {
    next.email = 'Enter a valid email address.';
  }
  if (password.length < 6) {
    next.password = 'Password must be at least 6 characters.';
  }
  return next;
}

export function validateCheckout({ name, phone, line, pin }) {
  const next = {};
  if (name.trim().length < 2) {
    next.name = 'Name must be at least 2 characters.';
  }
  if (!PHONE_RE.test(phone.trim())) {
    next.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (line.trim().length < 8) {
    next.line = 'Address must be at least 8 characters.';
  }
  if (!PIN_RE.test(pin.trim())) {
    next.pin = 'Enter a valid 6-digit PIN code.';
  }
  return next;
}

export function validateProduct({ name, price, stock, story, handmadeConfirmed }) {
  const next = {};
  const trimmedName = name.trim();
  const trimmedStory = story.trim();
  const numPrice = Number(price);
  const numStock = Number(stock);

  if (trimmedName.length < 3 || trimmedName.length > 60) {
    next.name = 'Product name must be 3–60 characters.';
  }
  if (!Number.isFinite(numPrice) || numPrice < 1 || numPrice > 500000) {
    next.price = 'Price must be between ₹1 and ₹5,00,000.';
  }
  if (
    !/^\d+$/.test(String(stock).trim()) ||
    !Number.isInteger(numStock) ||
    numStock < 1 ||
    numStock > 9999
  ) {
    next.stock = 'Stock must be a whole number of at least 1.';
  }
  if (trimmedStory.length < 10 || trimmedStory.length > 300) {
    next.story = 'Story must be 10–300 characters.';
  }
  if (!handmadeConfirmed) {
    next.handmade = 'Please confirm this item is handmade.';
  }
  return next;
}
