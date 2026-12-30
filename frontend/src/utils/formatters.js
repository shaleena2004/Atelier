export const formatLKR = (amount) => {
  const num = Number(amount || 0);
  return `LKR ${num.toLocaleString('en-LK')}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const ORDER_STATUS_STYLES = {
  Pending: 'bg-beige text-espresso border border-sand',
  Confirmed: 'bg-cream text-obsidian border border-taupe',
  Processing: 'bg-sand/50 text-obsidian border border-taupe',
  Shipped: 'bg-espresso/10 text-espresso border border-espresso/30',
  Delivered: 'bg-obsidian text-ivory',
  Cancelled: 'bg-red-50 text-red-800 border border-red-200',
};
