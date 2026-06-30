const KEY = 'kredit_tracker_v1';

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const defaults = () => ({ loans: [] });

export const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : defaults();
  } catch {
    return defaults();
  }
};

export const persist = (data) => {
  localStorage.setItem(KEY, JSON.stringify(data));
};

export const calcStats = (loan) => {
  const base = loan.amount || 0;
  const fee = loan.transferFee || 0;
  const totalOwed = base + fee;

  const cashPaid = (loan.payments || [])
    .filter(p => p.type !== 'inkind')
    .reduce((s, p) => s + (p.amount || 0), 0);
  const inkindValue = (loan.payments || [])
    .filter(p => p.type === 'inkind')
    .reduce((s, p) => s + (p.inkindValue || 0), 0);
  const totalPaid = cashPaid + inkindValue;
  const outstanding = Math.max(0, totalOwed - totalPaid);
  const pct = totalOwed > 0 ? Math.min(100, (totalPaid / totalOwed) * 100) : 0;
  const isOverdue =
    loan.status !== 'completed' &&
    loan.dueDate &&
    new Date(loan.dueDate) < new Date() &&
    outstanding > 0;

  return { base, fee, totalOwed, cashPaid, inkindValue, totalPaid, outstanding, pct, isOverdue };
};

export const exportJSON = (data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KreditTracker_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importJSON = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try { resolve(JSON.parse(e.target.result)); }
      catch { reject(new Error('Ungültige Datei')); }
    };
    reader.readAsText(file);
  });

export const fmt = (amount, currency = 'EUR') => {
  if (amount == null || isNaN(amount)) return '—';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: currency || 'EUR',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
};

export const daysLeft = (dueDate) => {
  if (!dueDate) return null;
  const diff = new Date(dueDate) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('');
