import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Dashboard({ onStartPay }) {
  const [merchants, setMerchants] = useState([])

  useEffect(()=>{ fetchMerchants() }, [])

  const fetchMerchants = async () => {
    try{
      const res = await axios.get('http://localhost:4000/api/merchants')
      setMerchants(res.data)
    }catch(err){ console.error(err) }
  }

  return (
    <div>
      <h3>Merchants</h3>
      <table className="table">
        <thead><tr><th>Merchant ID</th><th>Name</th><th>Business</th><th>Balance</th><th>Action</th></tr></thead>
        <tbody>
          {merchants.map(m => (
            <tr key={m.merchant_id}>
              <td>{m.merchant_uid}</td>
              <td>{m.merchant_name}</td>
              <td>{m.business_name}</td>
              <td>{m.account_balance}</td>
                  <td><button onClick={()=> onStartPay(m)}>Pay</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
