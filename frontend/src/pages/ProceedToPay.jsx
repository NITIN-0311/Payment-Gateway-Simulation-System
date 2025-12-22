import React, { useState } from 'react'
import PaymentMethods from './PaymentMethods'

export default function ProceedToPay({ context, onBack }) {
  // context is the merchant object from Dashboard
  const [amount, setAmount] = useState('')
  const [stage, setStage] = useState('init')
  const [session, setSession] = useState(null)
  const [msg, setMsg] = useState('')

  const start = async (e) => {
    e.preventDefault();
    if (!amount) return setMsg('Amount is required');
    if (!(Number(amount) > 0)) return setMsg('Amount must be positive');
    setSession({ merchant: context, amount });
    setStage('methods');
  }

  return (
    <div>
      <button onClick={onBack}>Back</button>
      <h3>Proceed To Pay: {context?.merchant_name} ({context?.merchant_uid})</h3>
      {stage === 'init' && (
        <form onSubmit={start} className="form-inline">
          <input placeholder="Amount" value={amount} onChange={e=>setAmount(e.target.value)} />
          <button type="submit">Continue</button>
        </form>
      )}
      {stage === 'methods' && <PaymentMethods session={session} />}
    </div>
  )
}
