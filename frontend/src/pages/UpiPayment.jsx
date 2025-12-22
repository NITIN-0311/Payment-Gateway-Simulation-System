import React, { useState } from 'react'
import axios from 'axios'

export default function UpiPayment({ session }) {
  const [form, setForm] = useState({ upi_handle:'', upi_pin:'' })
  const [msg, setMsg] = useState('')

  const submit = async (e) => {
    e.preventDefault();
    const errors = [];
    if (!/^[^\s@]+@[^\s@]+$/.test(form.upi_handle)) errors.push('Valid UPI handle required');
    if (!/^[0-9]{4,6}$/.test(form.upi_pin)) errors.push('Valid UPI PIN required');
    if (!(Number(session.amount) > 0)) errors.push('Amount must be positive');
    if (errors.length) { setMsg(errors.join('; ')); return; }

    try{
      const payload = { payment_method: 'UPI', merchant_uid: session.merchant.merchant_uid, amount: session.amount, ...form }
      const res = await axios.post('http://localhost:4000/api/pay/process', payload)
      setMsg('Payment ' + res.data.status + ' (txn ' + res.data.transaction_id + ')')
    }catch(err){
      setMsg(err.response?.data?.error || 'Error')
    }
  }

  return (
    <div>
      <h4>UPI</h4>
      <form onSubmit={submit} className="form-grid">
        <input placeholder="UPI Handle (eg name@upi)" value={form.upi_handle} onChange={e=>setForm({...form,upi_handle:e.target.value})} />
        <input placeholder="UPI PIN" value={form.upi_pin} onChange={e=>setForm({...form,upi_pin:e.target.value})} />
        <button type="submit">Pay {session.amount}</button>
      </form>
      <div className="msg">{msg}</div>
    </div>
  )
}
