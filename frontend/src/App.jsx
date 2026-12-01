import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ChatQA from './pages/ChatQA'
import CircularLibrary from './pages/CircularLibrary'
import TaskManager from './pages/TaskManager'
import RiskIntelligence from './pages/RiskIntelligence'
import AnomalyMonitor from './pages/AnomalyMonitor'
import ComplianceCalendar from './pages/ComplianceCalendar'
import ImpactAnalyzer from './pages/ImpactAnalyzer'
import AuditTrail from './pages/AuditTrail'
import Reports from './pages/Reports'
import Profile from './pages/Profile'
import ContractScanner from './pages/ContractScanner'
import FraudAlerts from './pages/FraudAlerts'
import DocumentUpload from './pages/DocumentUpload'
import AdminPanel from './pages/AdminPanel'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
      <Sidebar />
      <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-canvas)' }}>
        {children}
      </div>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login"            element={<Login />} />
            <Route path="/register"         element={<Register />} />
            <Route path="/"                 element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard"        element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/chat"             element={<ProtectedRoute><ChatQA /></ProtectedRoute>} />
            <Route path="/circulars"        element={<ProtectedRoute><CircularLibrary /></ProtectedRoute>} />
            <Route path="/tasks"            element={<ProtectedRoute><TaskManager /></ProtectedRoute>} />
            <Route path="/risk"             element={<ProtectedRoute><RiskIntelligence /></ProtectedRoute>} />
            <Route path="/anomaly"          element={<ProtectedRoute><AnomalyMonitor /></ProtectedRoute>} />
            <Route path="/calendar"         element={<ProtectedRoute><ComplianceCalendar /></ProtectedRoute>} />
            <Route path="/impact"           element={<ProtectedRoute><ImpactAnalyzer /></ProtectedRoute>} />
            <Route path="/audit"            element={<ProtectedRoute><AuditTrail /></ProtectedRoute>} />
            <Route path="/reports"          element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/profile"          element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/contract-scanner" element={<ProtectedRoute><ContractScanner /></ProtectedRoute>} />
            <Route path="/fraud-alerts"     element={<ProtectedRoute><FraudAlerts /></ProtectedRoute>} />
            <Route path="/upload"           element={<ProtectedRoute><DocumentUpload /></ProtectedRoute>} />
            <Route path="/admin"            element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
