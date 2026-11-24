/**
 * Formats a rupee amount in the Indian numbering system (e.g. ₹1,29,999).
 */
export function inr(amount) {
  const num = Math.round(Number(amount) || 0);
  try {
    return '₹' + num.toLocaleString('en-IN');
  } catch {
    const s = String(Math.abs(num));
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3);
    const formatted = rest
      ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3
      : last3;
    return (num < 0 ? '-₹' : '₹') + formatted;
  }
}

export function shortOrderId(orderId) {
  return String(orderId || '').slice(-6).toUpperCase() || 'ORDER';
}
