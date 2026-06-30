import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { useLang } from '../i18n/index.jsx';
import { calcStats, fmt, fmtDate, daysLeft, initials, exportJSON, importJSON } from '../store/loanStore';

export default function Dashboard() {
  const { data, commit } = useApp();
  const { t } = useLang();
  const navigate = useNavigate();
  const loans = data.loans || [];

  const activeLoans = loans.filter(l => l.status !== 'completed');
  const overdueLoans = activeLoans.filter(l => calcStats(l).isOverdue);

  const totalLent = loans.reduce((s, l) => s + (l.amount || 0) + (l.transferFee || 0), 0);
  const totalOutstanding = activeLoans.reduce((s, l) => s + calcStats(l).outstanding, 0);
  const totalPaid = loans.reduce((s, l) => s + calcStats(l).totalPaid, 0);

  const recentLoans = [...loans]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importJSON(file);
      if (imported && Array.isArray(imported.loans)) {
        commit(imported);
        alert(`✓ ${imported.loans.length} ${t('dash_import_success')}`);
      }
    } catch { alert(t('dash_import_fail')); }
    e.target.value = '';
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">KreditTracker</div>
        <div className="page-subtitle">{t('dash_subtitle')}</div>
      </div>

      {overdueLoans.length > 0 && (
        <div className="alert-banner danger">
          <span className="alert-icon">⚠️</span>
          <div className="alert-text">
            <strong>{overdueLoans.length} {overdueLoans.length === 1 ? t('dash_overdue_one') : t('dash_overdue_many')}</strong>
            <br />{overdueLoans.map(l => l.borrowerName).join(', ')}
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card gold">
          <div className="stat-label">{t('dash_total_lent')}</div>
          <div className="stat-value">{fmt(totalLent)}</div>
          <div className="stat-sub">
            {loans.length} {loans.length === 1 ? t('dash_loan_singular') : t('dash_loan_plural')} {t('dash_total_suffix')}
          </div>
        </div>

        <div className={`stat-card ${totalOutstanding > 0 ? 'danger' : 'success'}`}>
          <div className="stat-label">{t('dash_outstanding')}</div>
          <div className="stat-value">{fmt(totalOutstanding)}</div>
          <div className="stat-sub">{activeLoans.length} {t('dash_active')}</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">{t('dash_repaid')}</div>
          <div className="stat-value">{fmt(totalPaid)}</div>
          <div className="stat-sub">{loans.filter(l => l.status === 'completed').length} {t('dash_completed_count')}</div>
        </div>
      </div>

      {recentLoans.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💰</div>
          <div className="empty-title">{t('dash_empty_title')}</div>
          <div className="empty-text">{t('dash_empty_text')}</div>
          <button className="btn btn-gold" style={{ width: 'auto', padding: '14px 32px', marginTop: 8 }} onClick={() => navigate('/loans/new')}>
            {t('dash_empty_btn')}
          </button>
        </div>
      ) : (
        <div className="section">
          <div className="section-header">
            <div className="section-title">{t('dash_recent')}</div>
            <Link to="/loans" className="section-link">{t('dash_all')}</Link>
          </div>
          {recentLoans.map(loan => (
            <MiniCard key={loan.id} loan={loan} onClick={() => navigate(`/loans/${loan.id}`)} />
          ))}
        </div>
      )}

      <div className="section">
        <div className="section-title" style={{ marginBottom: 12 }}>{t('dash_data')}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="fab-btn secondary" onClick={() => exportJSON(data)} style={{ flex: 1 }}>
            {t('dash_export')}
          </button>
          <label className="fab-btn primary" style={{ flex: 1, cursor: 'pointer' }}>
            {t('dash_import')}
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          </label>
        </div>
        <div className="form-hint" style={{ marginTop: 8, padding: '0 4px' }}>
          {t('dash_backup_hint')}
        </div>
      </div>
    </div>
  );
}

function MiniCard({ loan, onClick }) {
  const { t } = useLang();
  const stats = calcStats(loan);
  const d = daysLeft(loan.dueDate);

  const dueLabel = () => {
    if (d === null) return '';
    if (d < 0) return `${Math.abs(d)}${t('dash_days_overdue')}`;
    if (d === 0) return t('dash_due_today');
    return `${t('dash_days_left')} ${d}${t('dash_days_unit')}`;
  };

  return (
    <div className="loan-card" onClick={onClick}>
      <div className="loan-card-header">
        <div className="avatar">{initials(loan.borrowerName)}</div>
        <div className="loan-card-info">
          <div className="loan-name">{loan.borrowerName}</div>
          <div className="loan-date">{t('since')} {fmtDate(loan.dateGiven)}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: stats.outstanding > 0 ? (stats.isOverdue ? 'var(--red)' : 'var(--text)') : 'var(--green)' }}>
            {fmt(stats.outstanding, loan.currency)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text2)' }}>{t('dash_outstanding_label')}</div>
        </div>
      </div>
      <div className="progress-wrap">
        <div className="progress-bar">
          <div
            className={`progress-fill ${loan.status === 'completed' ? 'done' : stats.isOverdue ? 'overdue' : ''}`}
            style={{ width: `${stats.pct}%` }}
          />
        </div>
        <div className="progress-labels">
          <span>{Math.round(stats.pct)}% {t('dash_paid_pct')}</span>
          {loan.dueDate && (
            <span style={{ color: d !== null && d < 0 ? 'var(--red)' : d !== null && d <= 14 ? 'var(--orange)' : 'var(--text3)' }}>
              {dueLabel()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
