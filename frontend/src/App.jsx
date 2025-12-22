import React, { useState } from 'react'
import MerchantForm from './pages/MerchantForm'
import CustomerForm from './pages/CustomerForm'
import Dashboard from './pages/Dashboard'
import ProceedToPay from './pages/ProceedToPay'
import Transactions from './pages/Transactions'

export default function App() {
  const [view, setView] = useState('dashboard')
  const [payContext, setPayContext] = useState(null)

  return (
    <div className="app">
      <header>
        <h2>Payment Gateway Simulation</h2>
        <nav>
          <button onClick={() => setView('dashboard')}>Dashboard</button>
          <button onClick={() => setView('merchant')}>Create Merchant</button>
          <button onClick={() => setView('customer')}>Create Customer</button>
          <button onClick={() => setView('transactions')}>Transactions</button>
        </nav>
      </header>
      <main>
        {view === 'dashboard' && <Dashboard onStartPay={(ctx) => { setPayContext(ctx); setView('proceed'); }} />}
        {view === 'merchant' && <MerchantForm onDone={() => setView('dashboard')} />}
        {view === 'customer' && <CustomerForm onDone={() => setView('dashboard')} />}
        {view === 'proceed' && <ProceedToPay context={payContext} onBack={() => setView('dashboard')} />}
        {view === 'transactions' && <Transactions />}
      </main>
    </div>
  )
}
