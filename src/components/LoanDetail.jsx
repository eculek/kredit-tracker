import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { useLang } from '../i18n/index.jsx';
import { calcStats, fmt, fmtDate, daysLeft, initials } from '../store/loanStore';
import PaymentModal from './PaymentModal';
import InstallmentModal from './InstallmentModal';

export default function LoanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateLoan, deleteLoan, addPayment, deletePayment, addInstallment, deleteInstallment } = useApp();
  const { t } = useLang();

  const loan = (data.loans || []).find(l => l.id === id);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showInstModal, setShowInstModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!loan) {
    return (
      <div className="page">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
        </div>
        <div className="empty-state"><div className="empty-icon">❌</div><div className="empty-title">{t('detail_not_found')}</div></div>
      </div>
    );
  }

  const stats = calcStats(loan);
  const d = daysLeft(loan.dueDate);
  const isDone = loan.status === 'completed';

  const dueLabel = () => {
    if (d === null) return '';
    if (d < 0) return `(${Math.abs(d)} ${t('days_overdue_long')})`;
    if (d === 0) return `(${t('due_today')})`;
    return `(${t('days_left_long')} ${d} ${t('days_unit_long')})`;
  };

  const handleDelete = () => {
    deleteLoan(id);
    navigate('/loans', { replace: true });
  };

  const sortedPayments = [...(loan.payments || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  const sortedInstallments = [...(loan.installments || [])].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div className="page">
      <div className="header-row">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div className="header-row-title">{t('detail_title')}</div>
        <button className="back-btn" onClick={() => navigate(`/loans/${id}/edit`)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
      </div>

      <div className="detail-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <div className="avatar" style={{ width: 54, height: 54, fontSize: 20 }}>{initials(loan.borrowerName)}</div>
          <div>
            <div className="hero-name">{loan.borrowerName}</div>
            <div className="hero-since">{t('since')} {fmtDate(loan.dateGiven)}</div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            {isDone
              ? <span className="badge done">{t('badge_done')}</span>
              : stats.isOverdue
              ? <span className="badge overdue">{t('badge_warn')}</span>
              : <span className="badge active">{t('badge_active')}</span>
            }
          </div>
        </div>

        <div className="hero-amounts">
          <div className="hero-amount">
            <div className="hero-amount-label">{t('loan_label')}</div>
            <div className="hero-amount-value">{fmt(stats.base, loan.currency)}</div>
          </div>
          {stats.fee > 0 && (
            <div className="hero-amount">
              <div className="hero-amount-label">{t('wise_fee')}</div>
              <div className="hero-amount-value" style={{ color: 'var(--blue)' }}>{fmt(stats.fee, loan.currency)}</div>
            </div>
          )}
          <div className="hero-amount">
            <div className="hero-amount-label">{t('total')}</div>
            <div className="hero-amount-value">{fmt(stats.totalOwed, loan.currency)}</div>
          </div>
          <div className="hero-amount">
            <div className="hero-amount-label">{t('repaid')}</div>
            <div className="hero-amount-value" style={{ color: 'var(--green)' }}>{fmt(stats.totalPaid, loan.currency)}</div>
          </div>
        </div>

        <div className="progress-wrap" style={{ marginBottom: 14 }}>
          <div className="progress-bar" style={{ height: 8 }}>
            <div
              className={`progress-fill ${isDone ? 'done' : stats.isOverdue ? 'overdue' : ''}`}
              style={{ width: `${stats.pct}%` }}
            />
          </div>
          <div className="progress-labels">
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>{Math.round(stats.pct)}{t('pct_paid')}</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: isDone ? 'var(--green)' : stats.isOverdue ? 'var(--red)' : 'var(--gold)' }}>
              {fmt(stats.outstanding, loan.currency)} {t('open')}
            </span>
          </div>
        </div>

        {loan.dueDate && (
          <div className={`due-badge ${isDone ? 'done' : d === null ? 'ok' : d < 0 ? 'late' : d <= 14 ? 'warn' : 'ok'}`}>
            📅 {t('due')} {fmtDate(loan.dueDate)}
            {!isDone && d !== null && <span style={{ marginLeft: 4 }}>{dueLabel()}</span>}
            {isDone && ' ✓'}
          </div>
        )}

        {loan.notes && (
          <div style={{ marginTop: 14, padding: '10px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: 10, fontSize: 13, color: 'var(--text2)', fontStyle: 'italic' }}>
            💬 {loan.notes}
          </div>
        )}
      </div>

      <div className="fab-row">
        <button className="fab-btn primary" onClick={() => setShowPayModal(true)}>{t('add_payment')}</button>
        <button className="fab-btn secondary" onClick={() => setShowInstModal(true)}>{t('plan_installment')}</button>
      </div>

      {sortedInstallments.length > 0 && (
        <div className="section">
          <div className="section-header">
            <div className="section-title">{t('installment_plan')} ({sortedInstallments.length})</div>
          </div>
          <div className="card">
            {sortedInstallments.map(inst => {
              const instDays = daysLeft(inst.dueDate);
              return (
                <div key={inst.id} className="inst-item">
                  <div className={`inst-dot ${instDays === null ? 'future' : instDays < 0 ? 'due' : instDays <= 7 ? 'soon' : 'future'}`} />
                  <div className="inst-info">
                    <div className="inst-date">{fmtDate(inst.dueDate)}</div>
                    {inst.description && <div className="inst-note">{inst.description}</div>}
                  </div>
                  {inst.amount > 0 && <div className="inst-amount">{fmt(inst.amount, loan.currency)}</div>}
                  <button className="inst-delete" onClick={() => deleteInstallment(id, inst.id)}>×</button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="section">
        <div className="section-header">
          <div className="section-title">{t('payments')} ({(loan.payments || []).length})</div>
          {stats.inkindValue > 0 && (
            <span style={{ fontSize: 12, color: 'var(--orange)' }}>
              🎁 {fmt(stats.inkindValue, loan.currency)} {t('inkind_total')}
            </span>
          )}
        </div>

        {sortedPayments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)', fontSize: 14 }}>
            {t('no_payments')}
          </div>
        ) : (
          <div className="card">
            {sortedPayments.map(p => (
              <PaymentRow key={p.id} payment={p} currency={loan.currency} onDelete={() => deletePayment(id, p.id)} />
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: '0 20px 8px' }}>
        <button
          className="fab-btn"
          style={{ marginBottom: 10, background: isDone ? 'var(--blue-bg)' : 'var(--green-bg)', borderColor: isDone ? 'rgba(77,166,255,0.3)' : 'rgba(0,200,150,0.3)', color: isDone ? 'var(--blue)' : 'var(--green)' }}
          onClick={() => updateLoan(id, { status: isDone ? 'active' : 'completed' })}
        >
          {isDone ? t('mark_active') : t('mark_complete')}
        </button>
        <button className="fab-btn danger-outline" onClick={() => setConfirmDelete(true)}>
          {t('delete_loan')}
        </button>
      </div>

      {showPayModal && (
        <PaymentModal
          currency={loan.currency}
          onSave={(p) => { addPayment(id, p); setShowPayModal(false); }}
          onClose={() => setShowPayModal(false)}
        />
      )}

      {showInstModal && (
        <InstallmentModal
          currency={loan.currency}
          onSave={(i) => { addInstallment(id, i); setShowInstModal(false); }}
          onClose={() => setShowInstModal(false)}
        />
      )}

      {confirmDelete && (
        <div className="confirm-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <div className="confirm-icon">🗑️</div>
            <div className="confirm-title">{t('confirm_delete_title')}</div>
            <div className="confirm-text">
              {t('confirm_delete_text').replace('{name}', loan.borrowerName)}
            </div>
            <div className="confirm-actions">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setConfirmDelete(false)}>{t('cancel')}</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDelete}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentRow({ payment, currency, onDelete }) {
  const { t } = useLang();
  const [showConfirm, setShowConfirm] = useState(false);

  const icons = { cash: '💵', transfer: '🏦', inkind: '🎁' };
  const labelKeys = { cash: 'pay_cash', transfer: 'pay_transfer', inkind: 'pay_inkind' };
  const classes = { cash: 'cash', transfer: 'transfer', inkind: 'inkind' };
  const value = payment.type === 'inkind' ? payment.inkindValue : payment.amount;

  return (
    <>
      <div className="payment-item">
        <div className={`payment-icon ${classes[payment.type] || 'cash'}`}>
          {icons[payment.type] || '💵'}
        </div>
        <div className="payment-info">
          <div className="payment-desc">{t(labelKeys[payment.type] || 'pay_cash')}</div>
          <div className="payment-date">{fmtDate(payment.date)}</div>
          {payment.description && <div className="payment-note">{payment.description}</div>}
        </div>
        <div className="payment-amount">
          <div className="payment-amount-value">+{fmt(value, currency)}</div>
          {payment.type === 'inkind' && <div className="payment-amount-sub">{t('est_value')}</div>}
        </div>
        <button className="payment-delete" onClick={() => setShowConfirm(true)}>×</button>
      </div>

      {showConfirm && (
        <div className="confirm-overlay" onClick={() => setShowConfirm(false)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <div className="confirm-icon">🗑️</div>
            <div className="confirm-title">{t('confirm_pay_title')}</div>
            <div className="confirm-text">{t('confirm_pay_text')}</div>
            <div className="confirm-actions">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowConfirm(false)}>{t('cancel')}</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={onDelete}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
