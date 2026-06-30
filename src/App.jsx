import React, { useState, useCallback, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import Dashboard from './components/Dashboard';
import LoanList from './components/LoanList';
import LoanDetail from './components/LoanDetail';
import LoanForm from './components/LoanForm';
import { load, persist, uid } from './store/loanStore';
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
      <HashRouter>
        <div className="app-shell">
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
    </Ctx.Provider>
  );
}
