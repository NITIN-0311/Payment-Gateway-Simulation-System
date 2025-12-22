import React, { useState } from 'react'
import axios from 'axios'

export default function MerchantForm({ onDone }) {
  const [form, setForm] = useState({
    merchant_name:'',email:'',phone:'',business_name:'',gst_number:'',account_number:'',bank_name:'',ifsc_code:'',address:'',contact_person:''
  })
  const [msg, setMsg] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    // client-side validation
    const errors = [];
    if (!form.merchant_name.trim()) errors.push('Merchant name required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.push('Valid email required');
    if (!/^[0-9]{7,15}$/.test(form.phone)) errors.push('Valid phone required');
    if (!form.business_name.trim()) errors.push('Business name required');
    if (!form.account_number.trim()) errors.push('Account number required');
    if (!form.bank_name.trim()) errors.push('Bank name required');
    if (!/^[A-Z]{4}0[0-9A-Z]{6}$/.test(form.ifsc_code)) errors.push('Valid IFSC required');
    if (!form.address.trim()) errors.push('Address required');
    if (errors.length) { setMsg(errors.join('; ')); return; }

    try {
      const res = await axios.post('http://localhost:4000/api/merchant', form)
      setMsg('Created merchant: ' + res.data.merchant_uid)
      setForm({merchant_name:'',email:'',phone:'',business_name:'',gst_number:'',account_number:'',bank_name:'',ifsc_code:'',address:'',contact_person:''})
      if (onDone) onDone()
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error')
    }
  }

  return (
    <div className="card">
      <h3>Create Merchant</h3>
      <form onSubmit={submit} className="form-grid">
        <input placeholder="Merchant Name" value={form.merchant_name} onChange={e=>setForm({...form,merchant_name:e.target.value})} />
        <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
        <input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
        <input placeholder="Business Name" value={form.business_name} onChange={e=>setForm({...form,business_name:e.target.value})} />
        <input placeholder="GST Number" value={form.gst_number} onChange={e=>setForm({...form,gst_number:e.target.value})} />
        <input placeholder="Account Number" value={form.account_number} onChange={e=>setForm({...form,account_number:e.target.value})} />
        <input placeholder="Bank Name" value={form.bank_name} onChange={e=>setForm({...form,bank_name:e.target.value})} />
        <input placeholder="IFSC Code" value={form.ifsc_code} onChange={e=>setForm({...form,ifsc_code:e.target.value})} />
        <input placeholder="Contact Person" value={form.contact_person} onChange={e=>setForm({...form,contact_person:e.target.value})} />
        <textarea placeholder="Address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} />
        <button type="submit">Create Merchant</button>
      </form>
      <div className="msg">{msg}</div>
    </div>
  )
}
