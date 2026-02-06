import type React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './layouts/admin/AdminLayout'
import Dashboard from '@/pages/admin/Dashboard'
import IPatroller from '@/pages/admin/IPatroller'
import Login from '@/pages/auth/Login'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Users from '@/pages/admin/Users'

function Page({ title }: { title: string }) {
  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold">{title}</h1>
    </div>
  )
}

function RequireAdmin({ children }: { children: React.ReactElement }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-6">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Redirect root to login for now */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          {/* Admin area with sidebar layout */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="i-patroller" element={<IPatroller />} />
            <Route path="command-center" element={<Page title="Command Center" />} />
            <Route path="action-center" element={<Page title="Action Center" />} />
            <Route path="incidents" element={<Page title="Incidents" />} />
            <Route path="reports" element={<Page title="Reports" />} />
            <Route path="users" element={<Users />} />
          </Route>
          {/* Fallback to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
