import React, { useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Search, Loader2 } from 'lucide-react'

export default function Predictor() {
  const [form, setForm] = useState({
    tenure: 12,
    monthlyCharges: 50.0,
    totalCharges: 600.0,
    contract: 'Month-to-month',
    internetService: 'Fiber optic',
    paymentMethod: 'Electronic check'
  })
  
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({...form, [e.target.name]: e.target.value})

  const handlePredict = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        tenure: parseInt(form.tenure),
        monthlyCharges: parseFloat(form.monthlyCharges),
        totalCharges: parseFloat(form.totalCharges)
      }
      const res = await axios.post('http://localhost:8000/api/predict', payload)
      setPrediction(res.data.data)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div className="glass-panel">
        <h2 style={{ marginBottom: '24px' }}>Customer Inference Profile</h2>
        <form onSubmit={handlePredict} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Tenure (Months)</label>
            <input type="number" name="tenure" value={form.tenure} onChange={handleChange} className="input-field" required />
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Monthly Charges</label>
              <input type="number" step="0.01" name="monthlyCharges" value={form.monthlyCharges} onChange={handleChange} className="input-field" required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Charges</label>
              <input type="number" step="0.01" name="totalCharges" value={form.totalCharges} onChange={handleChange} className="input-field" required />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Contract Type</label>
            <select name="contract" value={form.contract} onChange={handleChange} className="select-field">
              <option value="Month-to-month">Month-to-month</option>
              <option value="One year">One year</option>
              <option value="Two year">Two year</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Internet Service</label>
            <select name="internetService" value={form.internetService} onChange={handleChange} className="select-field">
              <option value="DSL">DSL</option>
              <option value="Fiber optic">Fiber optic</option>
              <option value="No">No</option>
            </select>
          </div>
          <button type="submit" className="btn" style={{ marginTop: '16px' }} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <Search />}
            Calculate Risk via C++ Bridge
          </button>
        </form>
      </div>

      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ marginBottom: '24px' }}>Prediction Results</h2>
        {prediction ? (
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Consensus Prediction</div>
              <div style={{ 
                fontSize: '3rem', fontWeight: 700, 
                color: prediction.consensus === 'CHURN' ? 'var(--danger-color)' : 'var(--success-color)' 
              }}>
                {prediction.consensus}
              </div>
            </div>
            
            <h4 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Model Confidence</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(prediction.predictions).map(([name, data]) => (
                <div key={name} style={{ background: 'rgba(0,0,0,0.2)', padding: '12px 16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 500, textTransform: 'uppercase' }}>{name}</span>
                  <span style={{ color: data.churn_prediction ? 'var(--danger-color)' : 'var(--success-color)' }}>
                    {(data.churn_probability * 100).toFixed(1)}% {data.churn_prediction ? 'Risk' : 'Safe'}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Submit the form to generate consensus predictions.
          </div>
        )}
      </div>
    </motion.div>
  )
}
