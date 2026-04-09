import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Predictor from './pages/Predictor'
import DataExplorer from './pages/DataExplorer'
import ModelAnalytics from './pages/ModelAnalytics'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="evaluation" element={<ModelAnalytics />} />
          <Route path="predict" element={<Predictor />} />
          <Route path="explore" element={<DataExplorer />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
