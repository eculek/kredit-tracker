import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { calcStats, fmt, fmtDate, daysLeft, initials, exportJSON, importJSON } from '../store/loanStore';

export default function Dashboard() {
  const { data, commit } = useApp();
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
        alert(`✓ ${imported.loans.length} Kredite importiert`);
      }
    } catch { alert('Import fehlgeschlagen'); }
    e.target.value = '';
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">KreditTracker</div>
        <div className="page-subtitle">Deine Ausleihungen im Überblick</div>
      </div>

      {overdueLoans.length > 0 && (
        <div className="alert-banner danger">
          <span className="alert-icon">⚠️</span>
          <div className="alert-text">
            <strong>{overdueLoans.length} {overdueLoans.length === 1 ? 'Kredit ist' : 'Kredite sind'} überfällig</strong>
            <br />{overdueLoans.map(l => l.borrowerName).join(', ')}
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card gold">
          <div className="stat-label">Gesamt ausgeliehen</div>
          <div className="stat-value">{fmt(totalLent)}</div>
          <div className="stat-sub">{loans.length} {loans.length === 1 ? 'Kredit' : 'Kredite'} insgesamt</div>
        </div>

        <div className={`stat-card ${totalOutstanding > 0 ? 'danger' : 'success'}`}>
          <div className="stat-label">Ausstehend</div>
          <div className="stat-value">{fmt(totalOutstanding)}</div>
          <div className="stat-sub">{activeLoans.length} aktiv</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">Zurückgezahlt</div>
          <div className="stat-value">{fmt(totalPaid)}</div>
          <div className="stat-sub">{loans.filter(l => l.status === 'completed').length} abgeschlossen</div>
        </div>
      </div>

      {recentLoans.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💰</div>
          <div className="empty-title">Noch keine Kredite</div>
          <div className="empty-text">Tippe auf + um deinen ersten Kredit einzutragen.</div>
          <button className="btn btn-gold" style={{ width: 'auto', padding: '14px 32px', marginTop: 8 }} onClick={() => navigate('/loans/new')}>
            Ersten Kredit eintragen
          </button>
        </div>
      ) : (
        <div className="section">
          <div className="section-header">
            <div className="section-title">Letzte Aktivität</div>
            <Link to="/loans" className="section-link">Alle →</Link>
          </div>
          {recentLoans.map(loan => (
            <MiniCard key={loan.id} loan={loan} onClick={() => navigate(`/loans/${loan.id}`)} />
          ))}
        </div>
      )}

      <div className="section">
        <div className="section-title" style={{ marginBottom: 12 }}>Daten</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="fab-btn secondary" onClick={() => exportJSON(data)} style={{ flex: 1 }}>
            📤 Exportieren
          </button>
          <label className="fab-btn primary" style={{ flex: 1, cursor: 'pointer' }}>
            📥 Importieren
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          </label>
        </div>
        <div className="form-hint" style={{ marginTop: 8, padding: '0 4px' }}>
          Speichere regelmäßig eine JSON-Sicherung in deinem OneDrive-Ordner.
        </div>
      </div>
    </div>
  );
}

function MiniCard({ loan, onClick }) {
  const stats = calcStats(loan);
  const d = daysLeft(loan.dueDate);

  return (
    <div className="loan-card" onClick={onClick}>
      <div className="loan-card-header">
        <div className="avatar">{initials(loan.borrowerName)}</div>
        <div className="loan-card-info">
          <div className="loan-name">{loan.borrowerName}</div>
          <div className="loan-date">seit {fmtDate(loan.dateGiven)}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: stats.outstanding > 0 ? (stats.isOverdue ? 'var(--red)' : 'var(--text)') : 'var(--green)' }}>
            {fmt(stats.outstanding, loan.currency)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text2)' }}>ausstehend</div>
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
          <span>{Math.round(stats.pct)}% bezahlt</span>
          {loan.dueDate && (
            <span style={{ color: d !== null && d < 0 ? 'var(--red)' : d !== null && d <= 14 ? 'var(--orange)' : 'var(--text3)' }}>
              {d === null ? '' : d < 0 ? `${Math.abs(d)}T überfällig` : d === 0 ? 'Heute fällig' : `noch ${d}T`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
