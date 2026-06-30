import React, { useState } from 'react';
import { useLang } from '../i18n/index.jsx';

export default function InstallmentModal({ currency = 'EUR', onSave, onClose }) {
  const { t } = useLang();
  const [dueDate, setDueDate] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!dueDate) { setError(t('inst_err')); return; }
    onSave({
      dueDate,
      amount: amount ? parseFloat(amount) : 0,
      description,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="modal-title">{t('inst_modal_title')}</div>

        <div className="form-group">
          <label className="form-label">{t('inst_due')}</label>
          <input
            type="date"
            className="form-input"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">{t('inst_amount')} ({currency}) — {t('optional')}</label>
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

        <div className="form-group">
          <label className="form-label">{t('inst_note')}</label>
          <input
            type="text"
            className="form-input"
            placeholder={t('inst_note_ph')}
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        <div className="form-hint" style={{ marginBottom: 16 }}>{t('inst_hint')}</div>

        {error && (
          <div style={{ color: 'var(--red)', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: 'var(--red-bg)', borderRadius: 8 }}>
            {error}
          </div>
        )}

        <div className="btn-row" style={{ padding: 0 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>{t('cancel')}</button>
          <button className="btn btn-gold" style={{ flex: 2 }} onClick={handleSave}>{t('inst_save')}</button>
        </div>
      </div>
    </div>
  );
}
