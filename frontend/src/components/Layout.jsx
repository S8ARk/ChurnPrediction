import React from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { Activity, BrainCircuit, Table, BarChart2 } from 'lucide-react'

export default function Layout() {
  return (
    <div className="flex" style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside className="glass-panel" style={{ width: '250px', margin: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="flex items-center gap-2">
          <div style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', padding: '8px', borderRadius: '8px' }}>
            <BrainCircuit size={24} color="white" />
          </div>
          <h2 className="text-gradient" style={{ fontSize: '1.25rem', margin: 0 }}>ChurnSight</h2>
        </div>
        
        <nav className="flex-col gap-2" style={{ display: 'flex' }}>
          <NavLink to="/dashboard" style={({ isActive }) => ({
            padding: '12px 16px', borderRadius: '8px', textDecoration: 'none', color: isActive ? 'white' : 'var(--text-secondary)',
            background: isActive ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
            display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.2s',
            fontWeight: isActive ? 600 : 400
          })}>
            <Activity size={20} /> Dashboard
          </NavLink>
          <NavLink to="/evaluation" style={({ isActive }) => ({
            padding: '12px 16px', borderRadius: '8px', textDecoration: 'none', color: isActive ? 'white' : 'var(--text-secondary)',
            background: isActive ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
            display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.2s',
            fontWeight: isActive ? 600 : 400
          })}>
            <BarChart2 size={20} /> Model Evaluation
          </NavLink>
          <NavLink to="/predict" style={({ isActive }) => ({
            padding: '12px 16px', borderRadius: '8px', textDecoration: 'none', color: isActive ? 'white' : 'var(--text-secondary)',
            background: isActive ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
            display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.2s',
            fontWeight: isActive ? 600 : 400
          })}>
            <BrainCircuit size={20} /> Predictor API
          </NavLink>
          <NavLink to="/explore" style={({ isActive }) => ({
            padding: '12px 16px', borderRadius: '8px', textDecoration: 'none', color: isActive ? 'white' : 'var(--text-secondary)',
            background: isActive ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
            display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.2s',
            fontWeight: isActive ? 600 : 400
          })}>
            <Table size={20} /> Data Explorer
          </NavLink>
        </nav>
      </aside>


      {/* Main Content */}
      <main style={{ flex: 1, padding: '16px 24px 16px 0', display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        <header className="glass-panel" style={{ marginBottom: '24px', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>C++ Core & FastAPI Powered</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success-color)' }}></span>
            <span style={{ fontSize: '0.875rem' }}>System Online</span>
          </div>
        </header>
        <div style={{ flex: 1 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
