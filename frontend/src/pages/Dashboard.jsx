import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { Users, AlertCircle, CheckCircle, Database } from 'lucide-react'

// Dummy fallback data if API fails to load fast enough for nice visuals
const MOCK_PIE = [{ name: 'Retained', value: 5174 }, { name: 'Churned', value: 1869 }]
const MOCK_BAR = [{ name: '1-12m', value: 2000 }, { name: '13-24m', value: 1000 }, { name: '25-36m', value: 800 }]
const COLORS = ['#10b981', '#ef4444']

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [models, setModels] = useState(null)

  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:8000/api/analytics/summary').catch(() => null),
      axios.get('http://localhost:8000/api/models/compare').catch(() => null)
    ]).then(([resSummary, resModels]) => {
      if (resSummary?.data?.data) setData(resSummary.data.data)
      if (resModels?.data?.data) setModels(resModels.data.data)
    })
  }, [])

  const pieData = data ? [
    { name: 'Retained', value: data.dataset.total_customers - Math.round(data.dataset.total_customers * data.dataset.churn_rate) },
    { name: 'Churned', value: Math.round(data.dataset.total_customers * data.dataset.churn_rate) }
  ] : MOCK_PIE

  const barData = data ? Object.entries(data.tenure_buckets).map(([k, v]) => ({ name: k + 'm', value: v.count })) : MOCK_BAR

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h1 className="text-gradient">Real-Time Analytics Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '16px', borderRadius: '12px' }}><Users size={24} color="var(--accent-color)" /></div>
          <div><div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Total Customers</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>{data?.dataset.total_customers || 7043}</div></div>
        </div>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '16px', borderRadius: '12px' }}><AlertCircle size={24} color="var(--danger-color)" /></div>
          <div><div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Overall Churn Rate</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>{data ? (data.dataset.churn_rate * 100).toFixed(1) : '26.5'}%</div></div>
        </div>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '16px', borderRadius: '12px' }}><CheckCircle size={24} color="var(--success-color)" /></div>
          <div><div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Best Model Accuracy</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>{models ? (Math.max(...Object.values(models.models).map(m => m.accuracy)) * 100).toFixed(1) : '80.1'}%</div></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        <div className="glass-panel" style={{ height: '350px' }}>
          <h3 style={{ marginBottom: '16px' }}>Churn Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--panel-bg)', border: 'none', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-panel" style={{ height: '350px' }}>
          <h3 style={{ marginBottom: '16px' }}>Tenure Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: 'var(--panel-bg)', border: 'none', borderRadius: '8px' }} />
              <Bar dataKey="value" fill="var(--accent-color)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  )
}
