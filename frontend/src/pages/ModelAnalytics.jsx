import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'

export default function ModelAnalytics() {
  const [modelData, setModelData] = useState(null)
  const [featureData, setFeatureData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:8000/api/models/compare'),
      axios.get('http://localhost:8000/api/analytics/features')
    ]).then(([resModels, resFeatures]) => {
      setModelData(resModels.data.data)
      setFeatureData(resFeatures.data.data.features)
      setLoading(false)
    }).catch(err => {
      console.error(err)
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{ padding: '24px' }}>Loading analytics...</div>
  if (!modelData || !featureData) return <div style={{ padding: '24px' }}>Error loading data. Make sure backend is running.</div>

  // Prepare Data for Comparison Chart (grouped bar chart)
  const comparisonData = Object.keys(modelData.models).map(key => {
    const m = modelData.models[key]
    return {
      name: m.name,
      Accuracy: Math.round(m.accuracy * 100),
      Precision: Math.round(m.precision * 100),
      Recall: Math.round(m.recall * 100),
      F1: Math.round(m.f1 * 100)
    }
  })

  // Get Best Model Confusion Matrix (assuming Random Forest is best or last)
  const bestModelKey = Object.keys(modelData.models).reduce((a, b) => modelData.models[a].accuracy > modelData.models[b].accuracy ? a : b)
  const bestModel = modelData.models[bestModelKey]
  const [[tn, fp], [fn, tp]] = bestModel.confusion_matrix

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h1 className="text-gradient">Model Evaluation & Insights</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Feature Importance */}
        <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '16px' }}>Feature Importance (Random Forest)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={featureData.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
              <XAxis type="number" stroke="var(--text-secondary)" />
              <YAxis dataKey="name" type="category" stroke="var(--text-secondary)" width={100} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: 'var(--panel-bg)', border: 'none', borderRadius: '8px' }} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="value" fill="var(--accent-color)" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Model Performance Comparison */}
        <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '16px' }}>Cross-Model Evaluation Metrics (%)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" domain={[0, 100]} />
              <Tooltip contentStyle={{ background: 'var(--panel-bg)', border: 'none', borderRadius: '8px' }} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="Accuracy" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Precision" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Recall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="F1" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Confusion Matrix Focus */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3>Confusion Matrix: {bestModel.name} (Best Model)</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Visualizing the True Positives (Churners predicted correctly), True Negatives (Retainers predicted correctly), False Positives, and False Negatives.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '24px', alignItems: 'center', maxWidth: '600px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '8px' }}>
            {/* Headers */}
            <div></div>
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Predicted RETAIN</div>
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Predicted CHURN</div>
            
            {/* Row 1 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Actual RETAIN</div>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success-color)', padding: '24px', borderRadius: '8px', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
              {tn}
              <div style={{ fontSize: '0.7rem', fontWeight: 'normal', opacity: 0.8 }}>True Negative</div>
            </div>
            <div style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b', padding: '24px', borderRadius: '8px', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
              {fp}
              <div style={{ fontSize: '0.7rem', fontWeight: 'normal', opacity: 0.8 }}>False Positive</div>
            </div>

            {/* Row 2 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Actual CHURN</div>
            <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger-color)', padding: '24px', borderRadius: '8px', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
              {fn}
              <div style={{ fontSize: '0.7rem', fontWeight: 'normal', opacity: 0.8 }}>False Negative</div>
            </div>
            <div style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6', padding: '24px', borderRadius: '8px', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
              {tp}
              <div style={{ fontSize: '0.7rem', fontWeight: 'normal', opacity: 0.8 }}>True Positive</div>
            </div>
          </div>
        </div>
      </div>

    </motion.div>
  )
}
