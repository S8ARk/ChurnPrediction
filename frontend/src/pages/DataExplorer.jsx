import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'

export default function DataExplorer() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('http://localhost:8000/api/data/explore?page=1&page_size=100')
      .then(res => {
        setData(res.data.data.rows)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ marginBottom: '24px' }}>C++ Preprocessed Dataset</h2>
      <div style={{ flex: 1, overflow: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
        {loading ? <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div> : 
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: 'rgba(255,255,255,0.05)', position: 'sticky', top: 0 }}>
            <tr>
              <th style={{ padding: '16px', borderBottom: '1px solid var(--border-color)' }}>CustomerID</th>
              <th style={{ padding: '16px', borderBottom: '1px solid var(--border-color)' }}>Tenure Norm</th>
              <th style={{ padding: '16px', borderBottom: '1px solid var(--border-color)' }}>Monthly Charges Norm</th>
              <th style={{ padding: '16px', borderBottom: '1px solid var(--border-color)' }}>Churn Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '12px 16px' }}>{row.customerID}</td>
                <td style={{ padding: '12px 16px' }}>{row.tenureNorm?.toFixed(2)}</td>
                <td style={{ padding: '12px 16px' }}>{row.monthlyChargesNorm?.toFixed(2)}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem',
                    background: row.churn ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: row.churn ? 'var(--danger-color)' : 'var(--success-color)'
                  }}>
                    {row.churn ? 'CHURN' : 'RETAIN'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>}
      </div>
    </motion.div>
  )
}
