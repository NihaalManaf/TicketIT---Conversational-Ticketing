import React, { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import Hero from './components/Hero'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import './App.css'

function AppContent() {
  const { isAuthenticated, loading } = useAuth()
  const [authMode, setAuthMode] = useState('login') // 'login' or 'register'

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Dashboard />
  }

  return (
    <div className="App">
      {authMode === 'login' ? (
        <Login onSwitchToRegister={() => setAuthMode('register')} />
      ) : (
        <Register onSwitchToLogin={() => setAuthMode('login')} />
      )}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

