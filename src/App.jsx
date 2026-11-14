import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import Home from './pages/Home'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import MyTheatres from './pages/theatre-owner/MyTheatres'
import TheatreForm from './pages/theatre-owner/TheatreForm'
import Screens from './pages/theatre-owner/Screens'
import Seats from './pages/theatre-owner/Seats'
import AdminTheatres from './pages/admin/AdminTheatres'
import AdminScreens from './pages/admin/AdminScreens'

const Unauthorized = () => (
  <div className="auth-container">
    <div className="auth-card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '3rem' }}>🚫</div>
      <h2>Access Denied</h2>
      <p>You don&apos;t have permission to view this page.</p>
      <a href="/" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>Go Home</a>
    </div>
  </div>
)

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Theatre Owner Routes */}
          <Route path="/owner/theatres" element={
            <ProtectedRoute allowedRoles={['TheatreOwner']}>
              <MyTheatres />
            </ProtectedRoute>
          } />
          <Route path="/owner/theatres/add" element={
            <ProtectedRoute allowedRoles={['TheatreOwner']}>
              <TheatreForm />
            </ProtectedRoute>
          } />
          <Route path="/owner/theatres/edit/:id" element={
            <ProtectedRoute allowedRoles={['TheatreOwner']}>
              <TheatreForm />
            </ProtectedRoute>
          } />
          <Route path="/owner/theatres/:theatreId/screens" element={
            <ProtectedRoute allowedRoles={['TheatreOwner']}>
              <Screens />
            </ProtectedRoute>
          } />
          <Route path="/owner/screens/:screenId/seats" element={
            <ProtectedRoute allowedRoles={['TheatreOwner']}>
              <Seats />
            </ProtectedRoute>
          } />

          {/* Super Admin Routes */}
          <Route path="/admin/theatres" element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
              <AdminTheatres />
            </ProtectedRoute>
          } />
          <Route path="/admin/theatres/:theatreId/screens" element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
              <AdminScreens />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
