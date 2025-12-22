import React, { useState } from 'react'
import DebitCardPayment from './DebitCardPayment'
import CreditCardPayment from './CreditCardPayment'
import UpiPayment from './UpiPayment'

export default function PaymentMethods({ session }) {
  const [method, setMethod] = useState('debit')

  return (
    <div className="three-pane">
      <aside className="methods">
        <h4>Payment Methods</h4>
        <ul>
          <li><button onClick={()=>setMethod('debit')}>Debit Card</button></li>
          <li><button onClick={()=>setMethod('credit')}>Credit Card</button></li>
          <li><button onClick={()=>setMethod('upi')}>UPI</button></li>
        </ul>
      </aside>
      <section className="method-detail">
        {method === 'debit' && <DebitCardPayment session={session} />}
        {method === 'credit' && <CreditCardPayment session={session} />}
        {method === 'upi' && <UpiPayment session={session} />}
      </section>
      <aside className="merchant-detail">
        <h4>Merchant Details</h4>
        <div><strong>UID:</strong> {session?.merchant?.merchant_uid}</div>
        <div><strong>Name:</strong> {session?.merchant?.merchant_name}</div>
        <div><strong>Business:</strong> {session?.merchant?.business_name}</div>
        <div><strong>Bank:</strong> {session?.merchant?.bank_name}</div>
      </aside>
    </div>
  )
}
