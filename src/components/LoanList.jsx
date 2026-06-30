import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { calcStats, fmt, fmtDate, daysLeft, initials } from '../store/loanStore';

const FILTERS = [
  { key: 'all', label: 'Alle' },
  { key: 'active', label: 'Aktiv' },
  { key: 'overdue', label: 'Überfällig' },
  { key: 'completed', label: 'Abgeschlossen' },
];

export default function LoanList() {
  const { data } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const loans = (data.loans || []).filter(loan => {
    const stats = calcStats(loan);
    if (filter === 'active') return loan.status !== 'completed' && !stats.isOverdue;
    if (filter === 'overdue') return stats.isOverdue;
    if (filter === 'completed') return loan.status === 'completed';
    return true;
  }).filter(l =>
    !search || l.borrowerName?.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => {
    const sa = calcStats(a), sb = calcStats(b);
    if (sa.isOverdue && !sb.isOverdue) return -1;
    if (!sa.isOverdue && sb.isOverdue) return 1;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Kredite</div>
        <div className="page-subtitle">{(data.loans || []).length} eingetragen</div>
      </div>

      <div className="search-bar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="search"
          className="form-input"
          style={{ paddingLeft: 44, background: 'var(--card)' }}
          placeholder="Nach Namen suchen…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="chips">
        {FILTERS.map(f => (
          <button key={f.key} className={`chip ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '0 20px' }}>
        {loans.length === 0 ? (
          <div className="empty-state" style={{ paddingTop: 40 }}>
            <div className="empty-icon">🔍</div>
            <div className="empty-title">Keine Kredite gefunden</div>
            <div className="empty-text">
              {search ? 'Versuche einen anderen Suchbegriff.' : 'Noch keine Kredite in dieser Kategorie.'}
            </div>
          </div>
        ) : (
          loans.map(loan => <LoanCard key={loan.id} loan={loan} onClick={() => navigate(`/loans/${loan.id}`)} />)
        )}
      </div>
    </div>
  );
}

function LoanCard({ loan, onClick }) {
  const stats = calcStats(loan);
  const d = daysLeft(loan.dueDate);
  const isDone = loan.status === 'completed';

  return (
    <div className="loan-card" onClick={onClick}>
      <div className="loan-card-header">
        <div className="avatar">{initials(loan.borrowerName)}</div>
        <div className="loan-card-info">
          <div className="loan-name">{loan.borrowerName}</div>
          <div className="loan-date">
            {fmtDate(loan.dateGiven)}
            {loan.currency && loan.currency !== 'EUR' && (
              <span className="tag fee" style={{ marginLeft: 6 }}>{loan.currency}</span>
            )}
          </div>
        </div>
        <div>
          {isDone
            ? <span className="badge done">✓ Bezahlt</span>
            : stats.isOverdue
            ? <span className="badge overdue">Überfällig</span>
            : <span className="badge active">Aktiv</span>
          }
        </div>
      </div>

      <div className="loan-amounts">
        <div className="loan-total">
          Geliehen: <span>{fmt(stats.base, loan.currency)}</span>
          {stats.fee > 0 && <span style={{ color: 'var(--blue)', marginLeft: 4, fontSize: 12 }}>+{fmt(stats.fee, loan.currency)} Gebühr</span>}
        </div>
        <div className="loan-outstanding">
          <div className="loan-outstanding-label">Ausstehend</div>
          <div className={`loan-outstanding-value ${isDone ? 'done' : stats.isOverdue ? 'overdue' : ''}`}>
            {fmt(stats.outstanding, loan.currency)}
          </div>
        </div>
      </div>

      <div className="progress-wrap">
        <div className="progress-bar">
          <div
            className={`progress-fill ${isDone ? 'done' : stats.isOverdue ? 'overdue' : ''}`}
            style={{ width: `${stats.pct}%` }}
          />
        </div>
        <div className="progress-labels">
          <span>{Math.round(stats.pct)}% zurückgezahlt</span>
          {loan.dueDate && (
            <span style={{ color: d !== null && d < 0 ? 'var(--red)' : d !== null && d <= 14 ? 'var(--orange)' : 'var(--text3)' }}>
              {isDone ? '' : d === null ? '' : d < 0 ? `${Math.abs(d)}T überfällig` : d === 0 ? 'Heute fällig' : `noch ${d}T`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
