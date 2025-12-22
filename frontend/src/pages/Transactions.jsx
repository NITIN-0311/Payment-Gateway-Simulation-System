import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [filter, setFilter] = useState({ method: '', merchant_uid: '' })

  const load = async () => {
    try{
      const params = {}
      if (filter.method) params.method = filter.method
      if (filter.merchant_uid) params.merchant_uid = filter.merchant_uid
      const res = await axios.get('http://localhost:4000/api/transactions', { params })
      setTransactions(res.data)
    }catch(err){ console.error(err) }
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h3>Transactions</h3>
      <div style={{display:'flex',gap:8,marginBottom:12}}>
        <select value={filter.method} onChange={e=>setFilter({...filter,method:e.target.value})}>
          <option value="">All Methods</option>
          <option value="DEBIT">Debit</option>
          <option value="CREDIT">Credit</option>
          <option value="UPI">UPI</option>
        </select>
        <input placeholder="Merchant UID" value={filter.merchant_uid} onChange={e=>setFilter({...filter,merchant_uid:e.target.value})} />
        <button onClick={load}>Filter</button>
      </div>

      <table className="table">
        <thead><tr><th>ID</th><th>Merchant</th><th>Method</th><th>Account</th><th>Amount</th><th>Status</th><th>Time</th></tr></thead>
        <tbody>
          {transactions.map(t=> (
            <tr key={t.transaction_id}>
              <td>{t.transaction_id}</td>
              <td>{t.merchant_uid} — {t.merchant_name}</td>
              <td>{t.payment_method}</td>
              <td>{t.account_number}</td>
              <td>{t.amount}</td>
              <td>{t.status}</td>
              <td>{new Date(t.timestamp).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
