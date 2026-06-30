import React, { useState } from 'react';

const TYPES = [
  { key: 'cash',     emoji: '💵', label: 'Bargeld' },
  { key: 'transfer', emoji: '🏦', label: 'Überweisung' },
  { key: 'inkind',   emoji: '🎁', label: 'Naturalien' },
];

export default function PaymentModal({ currency = 'EUR', onSave, onClose }) {
  const [type, setType] = useState('cash');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [inkindValue, setInkindValue] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!date) { setError('Bitte Datum angeben.'); return; }
    if (type !== 'inkind' && (!amount || isNaN(+amount) || +amount <= 0)) {
      setError('Bitte gültigen Betrag eingeben.'); return;
    }
    if (type === 'inkind' && !description) {
      setError('Bitte Art der Naturalien angeben.'); return;
    }
    onSave({
      type,
      date,
      amount: type !== 'inkind' ? parseFloat(amount) : 0,
      inkindValue: type === 'inkind' ? parseFloat(inkindValue) || 0 : 0,
      description,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="modal-title">Zahlung eintragen</div>

        <div className="form-group">
          <div className="form-label">Art der Zahlung</div>
          <div className="type-selector">
            {TYPES.map(t => (
              <button
                key={t.key}
                className={`type-option ${type === t.key ? 'active' : ''}`}
                onClick={() => setType(t.key)}
              >
                <span className="type-emoji">{t.emoji}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Datum</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>

          {type !== 'inkind' ? (
            <div className="form-group">
              <label className="form-label">Betrag ({currency})</label>
              <input
                type="number"
                inputMode="decimal"
                className="form-input"
                placeholder="0,00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Schätzwert ({currency})</label>
              <input
                type="number"
                inputMode="decimal"
                className="form-input"
                placeholder="0,00"
                value={inkindValue}
                onChange={e => setInkindValue(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">
            {type === 'inkind' ? 'Beschreibung (z.B. "1 Sack Reis")' : 'Notiz (optional)'}
          </label>
          <input
            type="text"
            className="form-input"
            placeholder={type === 'inkind' ? '1 Sack Reis, ~5 kg' : 'Überweisung via PayPal…'}
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        {type === 'inkind' && (
          <div className="form-hint" style={{ marginBottom: 16 }}>
            💡 Naturalien werden mit dem Schätzwert auf den ausstehenden Betrag angerechnet.
          </div>
        )}

        {error && (
          <div style={{ color: 'var(--red)', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: 'var(--red-bg)', borderRadius: 8 }}>
            {error}
          </div>
        )}

        <div className="btn-row" style={{ padding: 0, marginTop: 4 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Abbrechen</button>
          <button className="btn btn-gold" style={{ flex: 2 }} onClick={handleSave}>Zahlung speichern</button>
        </div>
      </div>
    </div>
  );
}
