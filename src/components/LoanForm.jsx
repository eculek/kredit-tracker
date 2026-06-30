import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../App';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'PHP', 'THB', 'IDR', 'VND', 'MXN', 'BRL'];

const today = () => new Date().toISOString().split('T')[0];

export default function LoanForm({ editing }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, addLoan, updateLoan } = useApp();

  const existing = editing ? (data.loans || []).find(l => l.id === id) : null;

  const [form, setForm] = useState({
    borrowerName: existing?.borrowerName || '',
    amount: existing?.amount?.toString() || '',
    currency: existing?.currency || 'EUR',
    dateGiven: existing?.dateGiven || today(),
    dueDate: existing?.dueDate || '',
    transferFee: existing?.transferFee?.toString() || '',
    notes: existing?.notes || '',
  });
  const [error, setError] = useState('');

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const handleSave = () => {
    if (!form.borrowerName.trim()) { setError('Bitte Namen angeben.'); return; }
    if (!form.amount || isNaN(+form.amount) || +form.amount <= 0) { setError('Bitte gültigen Betrag eingeben.'); return; }
    if (!form.dateGiven) { setError('Bitte Datum angeben.'); return; }

    const fields = {
      borrowerName: form.borrowerName.trim(),
      amount: parseFloat(form.amount),
      currency: form.currency,
      dateGiven: form.dateGiven,
      dueDate: form.dueDate || null,
      transferFee: form.transferFee ? parseFloat(form.transferFee) : 0,
      notes: form.notes.trim(),
    };

    if (editing) {
      updateLoan(id, fields);
      navigate(`/loans/${id}`, { replace: true });
    } else {
      const newId = addLoan(fields);
      navigate(`/loans/${newId}`, { replace: true });
    }
  };

  return (
    <div className="page">
      <div className="header-row">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div className="header-row-title">{editing ? 'Kredit bearbeiten' : 'Neuer Kredit'}</div>
      </div>

      <div className="form-page">

        <div className="form-group">
          <label className="form-label">Kreditnehmer *</label>
          <input
            type="text"
            className="form-input"
            placeholder="Name der Person"
            value={form.borrowerName}
            onChange={e => set('borrowerName', e.target.value)}
            autoFocus={!editing}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Betrag *</label>
            <input
              type="number"
              inputMode="decimal"
              className="form-input"
              placeholder="0,00"
              value={form.amount}
              onChange={e => set('amount', e.target.value)}
              min="0"
              step="0.01"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Währung</label>
            <select className="form-input" value={form.currency} onChange={e => set('currency', e.target.value)}>
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Ausgezahlt am *</label>
            <input
              type="date"
              className="form-input"
              value={form.dateGiven}
              onChange={e => set('dateGiven', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Fällig am</label>
            <input
              type="date"
              className="form-input"
              value={form.dueDate}
              onChange={e => set('dueDate', e.target.value)}
              min={form.dateGiven}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Wise-Gebühr ({form.currency})
            <span className="tag fee" style={{ marginLeft: 8 }}>optional</span>
          </label>
          <input
            type="number"
            inputMode="decimal"
            className="form-input"
            placeholder="0,00"
            value={form.transferFee}
            onChange={e => set('transferFee', e.target.value)}
            min="0"
            step="0.01"
          />
          <div className="form-hint">
            Überweisungsgebühr via Wise – wird dem ausstehenden Betrag zugerechnet.
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Notizen</label>
          <textarea
            className="form-input form-textarea"
            placeholder="Zweck des Kredits, Abmachungen, besondere Konditionen…"
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
          />
        </div>

        {error && (
          <div style={{ color: 'var(--red)', fontSize: 13, marginBottom: 16, padding: '10px 14px', background: 'var(--red-bg)', borderRadius: 10 }}>
            ⚠ {error}
          </div>
        )}

        <button className="btn btn-gold" onClick={handleSave}>
          {editing ? '✓ Änderungen speichern' : '✓ Kredit eintragen'}
        </button>
      </div>
    </div>
  );
}
