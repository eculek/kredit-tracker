import React, { useState, useCallback, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import Dashboard from './components/Dashboard';
import LoanList from './components/LoanList';
import LoanDetail from './components/LoanDetail';
import LoanForm from './components/LoanForm';
import { load, persist, uid } from './store/loanStore';
import { LangProvider, useLang } from './i18n/index.jsx';
import './App.css';

export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export default function App() {
  const [data, setData] = useState(() => load());

  const commit = useCallback((d) => {
    setData(d);
    persist(d);
  }, []);

  const addLoan = useCallback((fields) => {
    const loan = { id: uid(), ...fields, payments: [], installments: [], status: 'active', createdAt: new Date().toISOString() };
    commit({ ...data, loans: [...data.loans, loan] });
    return loan.id;
  }, [data, commit]);

  const updateLoan = useCallback((id, patch) => {
    commit({ ...data, loans: data.loans.map(l => l.id === id ? { ...l, ...patch } : l) });
  }, [data, commit]);

  const deleteLoan = useCallback((id) => {
    commit({ ...data, loans: data.loans.filter(l => l.id !== id) });
  }, [data, commit]);

  const addPayment = useCallback((loanId, payment) => {
    commit({
      ...data,
      loans: data.loans.map(l =>
        l.id === loanId
          ? { ...l, payments: [...(l.payments || []), { id: uid(), ...payment }] }
          : l
      ),
    });
  }, [data, commit]);

  const deletePayment = useCallback((loanId, paymentId) => {
    commit({
      ...data,
      loans: data.loans.map(l =>
        l.id === loanId
          ? { ...l, payments: (l.payments || []).filter(p => p.id !== paymentId) }
          : l
      ),
    });
  }, [data, commit]);

  const addInstallment = useCallback((loanId, inst) => {
    commit({
      ...data,
      loans: data.loans.map(l =>
        l.id === loanId
          ? { ...l, installments: [...(l.installments || []), { id: uid(), ...inst }] }
          : l
      ),
    });
  }, [data, commit]);

  const deleteInstallment = useCallback((loanId, instId) => {
    commit({
      ...data,
      loans: data.loans.map(l =>
        l.id === loanId
          ? { ...l, installments: (l.installments || []).filter(i => i.id !== instId) }
          : l
      ),
    });
  }, [data, commit]);

  const ctx = { data, commit, addLoan, updateLoan, deleteLoan, addPayment, deletePayment, addInstallment, deleteInstallment };

  return (
    <Ctx.Provider value={ctx}>
      <LangProvider>
        <HashRouter>
          <div className="app-shell">
            <LangToggle />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/loans" element={<LoanList />} />
              <Route path="/loans/new" element={<LoanForm />} />
              <Route path="/loans/:id" element={<LoanDetail />} />
              <Route path="/loans/:id/edit" element={<LoanForm editing />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <NavBar />
          </div>
        </HashRouter>
      </LangProvider>
    </Ctx.Provider>
  );
}

function LangToggle() {
  const { lang, toggle } = useLang();
  return (
    <button
      onClick={toggle}
      style={{
        position: 'fixed', top: 16, right: 16, zIndex: 50,
        background: 'rgba(17,34,68,0.9)', border: '1px solid rgba(240,185,11,0.3)',
        borderRadius: 20, padding: '5px 12px', color: 'var(--gold)',
        fontSize: 13, fontWeight: 700, cursor: 'pointer', letterSpacing: 1,
        backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      {lang === 'de' ? 'EN' : 'DE'}
    </button>
  );
}
