import React, { useState } from 'react'
import axios from 'axios'

export default function DebitCardPayment({ session }) {
  const [form, setForm] = useState({ card_number:'', expiry_month:'', expiry_year:'', cvv:'' })
  const [msg, setMsg] = useState('')

  const submit = async (e) => {
    e.preventDefault();
    // client-side validation
    const errors = [];
    if (!/^[0-9]{13,19}$/.test(form.card_number)) errors.push('Valid card number required');
    if (!/^[0-9]{1,2}$/.test(form.expiry_month) || !/^[0-9]{2,4}$/.test(form.expiry_year)) errors.push('Valid expiry required');
    if (!/^[0-9]{3,4}$/.test(form.cvv)) errors.push('Valid CVV required');
    if (!(Number(session.amount) > 0)) errors.push('Amount must be positive');
    if (errors.length) { setMsg(errors.join('; ')); return; }

    try {
      const payload = { payment_method: 'DEBIT', merchant_uid: session.merchant.merchant_uid, amount: session.amount, ...form }
      const res = await axios.post('http://localhost:4000/api/pay/process', payload)
      setMsg('Payment ' + res.data.status + ' (txn ' + res.data.transaction_id + ')')
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error')
    }
  }

  return (
    <div>
      <h4>Debit Card</h4>
      <form onSubmit={submit} className="form-grid">
        <input placeholder="Card Number" value={form.card_number} onChange={e=>setForm({...form,card_number:e.target.value})} />
        <input placeholder="Expiry Month" value={form.expiry_month} onChange={e=>setForm({...form,expiry_month:e.target.value})} />
        <input placeholder="Expiry Year" value={form.expiry_year} onChange={e=>setForm({...form,expiry_year:e.target.value})} />
        <input placeholder="CVV" value={form.cvv} onChange={e=>setForm({...form,cvv:e.target.value})} />
        <button type="submit">Pay {session.amount}</button>
      </form>
      <div className="msg">{msg}</div>
    </div>
  )
}
