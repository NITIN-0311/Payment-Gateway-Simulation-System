import React, { useState } from 'react'
import axios from 'axios'

export default function CustomerForm({ onDone }) {
  const [form, setForm] = useState({
    customer_name:'',email:'',phone:'',account_number:'',bank_name:'',ifsc_code:'',address:'',
    card_number:'',expiry_month:'',expiry_year:'',cvv:'',card_holder_name:'',balance:'1000.00'
  })
  const [msg, setMsg] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    // client-side validation
    const errors = [];
    if (!form.customer_name.trim()) errors.push('Customer name required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.push('Valid email required');
    if (!/^[0-9]{7,15}$/.test(form.phone)) errors.push('Valid phone required');
    if (!/^[0-9A-Za-z\-]{6,32}$/.test(form.account_number)) errors.push('Valid account number required');
    if (!form.bank_name.trim()) errors.push('Bank name required');
    if (!/^[A-Z]{4}0[0-9A-Z]{6}$/.test(form.ifsc_code)) errors.push('Valid IFSC required');
    if (!form.address.trim()) errors.push('Address required');

    if (!/^[0-9]{13,19}$/.test(form.card_number)) errors.push('Valid card number required');
    if (!/^[0-9]{1,2}$/.test(form.expiry_month) || !/^[0-9]{2,4}$/.test(form.expiry_year)) errors.push('Valid expiry required');
    if (!/^[0-9]{3,4}$/.test(form.cvv)) errors.push('Valid CVV required');
    if (!form.card_holder_name.trim()) errors.push('Card holder name required');
    if (!(Number(form.balance) > 0)) errors.push('Balance must be positive');

    if (errors.length) { setMsg(errors.join('; ')); return; }

    try {
      const res = await axios.post('http://localhost:4000/api/customer', form)
      setMsg('Created customer id: ' + res.data.customer_id)
      setForm({customer_name:'',email:'',phone:'',account_number:'',bank_name:'',ifsc_code:'',address:'',card_number:'',expiry_month:'',expiry_year:'',cvv:'',card_holder_name:'',balance:'1000.00'})
      if (onDone) onDone()
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error')
    }
  }

  return (
    <div className="card">
      <h3>Create Customer + Debit Card</h3>
      <form onSubmit={submit} className="form-grid">
        <input placeholder="Customer Name" value={form.customer_name} onChange={e=>setForm({...form,customer_name:e.target.value})} />
        <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
        <input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
        <input placeholder="Account Number" value={form.account_number} onChange={e=>setForm({...form,account_number:e.target.value})} />
        <input placeholder="Bank Name" value={form.bank_name} onChange={e=>setForm({...form,bank_name:e.target.value})} />
        <input placeholder="IFSC" value={form.ifsc_code} onChange={e=>setForm({...form,ifsc_code:e.target.value})} />
        <textarea placeholder="Address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} />

        <h4>Debit Card</h4>
        <input placeholder="Card Number (16 digits)" value={form.card_number} onChange={e=>setForm({...form,card_number:e.target.value})} />
        <input placeholder="Expiry Month" value={form.expiry_month} onChange={e=>setForm({...form,expiry_month:e.target.value})} />
        <input placeholder="Expiry Year" value={form.expiry_year} onChange={e=>setForm({...form,expiry_year:e.target.value})} />
        <input placeholder="CVV" value={form.cvv} onChange={e=>setForm({...form,cvv:e.target.value})} />
        <input placeholder="Card Holder Name" value={form.card_holder_name} onChange={e=>setForm({...form,card_holder_name:e.target.value})} />
        <input placeholder="Balance" value={form.balance} onChange={e=>setForm({...form,balance:e.target.value})} />

        <button type="submit">Create Customer</button>
      </form>
      <div className="msg">{msg}</div>
    </div>
  )
}
