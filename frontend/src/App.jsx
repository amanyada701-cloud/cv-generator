import { Route, Routes, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Sidebar from './components/Layout/Sidebar'
import Topbar from './components/Layout/Topbar'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ResumeBuilderPage from './pages/ResumeBuilderPage'
import ResumePreviewPage from './pages/ResumePreviewPage'
import TemplatesPage from './pages/TemplatesPage'
import PortfolioPage from './pages/PortfolioPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import LandingPage from './pages/LandingPage'
import PublicPortfolioPage from './pages/PublicPortfolioPage'

function App() {
  const { user } = useAuth()
  const PrivateRoute = ({ children }) => (user ? children : <Navigate to="/login" replace />)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {user && <Sidebar />}
      <div className={`transition-all duration-300 ${user ? 'ml-64' : ''}`}>
        {user && <Topbar />}
        <main className="p-6"> 
          <Routes>
            <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
            <Route path="/builder" element={<PrivateRoute><ResumeBuilderPage /></PrivateRoute>} />
            <Route path="/preview" element={<PrivateRoute><ResumePreviewPage /></PrivateRoute>} />
            <Route path="/templates" element={<PrivateRoute><TemplatesPage /></PrivateRoute>} />
            <Route path="/portfolio" element={<PrivateRoute><PortfolioPage /></PrivateRoute>} />
            <Route path="/portfolio/:publicUrl" element={<PublicPortfolioPage />} />
            <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute><AdminDashboardPage /></PrivateRoute>} />
            <Route path="/*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App
