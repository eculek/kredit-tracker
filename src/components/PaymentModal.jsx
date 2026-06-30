import React, { useState } from 'react';
import { useLang } from '../i18n/index.jsx';

export default function PaymentModal({ currency = 'EUR', onSave, onClose }) {
  const { t } = useLang();
  const [type, setType] = useState('cash');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [inkindValue, setInkindValue] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const types = [
    { key: 'cash',     emoji: '💵', label: t('pay_cash_label') },
    { key: 'transfer', emoji: '🏦', label: t('pay_transfer_label') },
    { key: 'inkind',   emoji: '🎁', label: t('pay_inkind_label') },
  ];

  const handleSave = () => {
    if (!date) { setError(t('pay_err_date')); return; }
    if (type !== 'inkind' && (!amount || isNaN(+amount) || +amount <= 0)) {
      setError(t('pay_err_amount')); return;
    }
    if (type === 'inkind' && !description) {
      setError(t('pay_err_desc')); return;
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
        <div className="modal-title">{t('pay_modal_title')}</div>

        <div className="form-group">
          <div className="form-label">{t('pay_type_label')}</div>
          <div className="type-selector">
            {types.map(tp => (
              <button
                key={tp.key}
                className={`type-option ${type === tp.key ? 'active' : ''}`}
                onClick={() => setType(tp.key)}
              >
                <span className="type-emoji">{tp.emoji}</span>
                {tp.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">{t('pay_date')}</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>

          {type !== 'inkind' ? (
            <div className="form-group">
              <label className="form-label">{t('pay_amount')} ({currency})</label>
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
              <label className="form-label">{t('pay_est')} ({currency})</label>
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
            {type === 'inkind' ? t('pay_desc_inkind') : t('pay_desc_other')}
          </label>
          <input
            type="text"
            className="form-input"
            placeholder={type === 'inkind' ? t('pay_ph_inkind') : t('pay_ph_other')}
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        {type === 'inkind' && (
          <div className="form-hint" style={{ marginBottom: 16 }}>{t('pay_inkind_hint')}</div>
        )}

        {error && (
          <div style={{ color: 'var(--red)', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: 'var(--red-bg)', borderRadius: 8 }}>
            {error}
          </div>
        )}

        <div className="btn-row" style={{ padding: 0, marginTop: 4 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>{t('cancel')}</button>
          <button className="btn btn-gold" style={{ flex: 2 }} onClick={handleSave}>{t('pay_save')}</button>
        </div>
      </div>
    </div>
  );
}
