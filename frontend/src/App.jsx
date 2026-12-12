import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import Protected from './components/Protected.jsx'
import MainMap from './components/MainMap.jsx'
import TimeSlider from './components/TimeSlider.jsx'
import AdminDashboard from './components/AdminDashboard.jsx'
import CitizenPortal from './components/CitizenPortal.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Knowledge from './pages/Knowledge.jsx'
import DataCenter from './pages/DataCenter.jsx'
import UsersPage from './pages/UsersPage.jsx'
import StaffOps from './pages/StaffOps.jsx'
import ReportsHub from './pages/ReportsHub.jsx'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 2800 }} />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="ban-do" element={<MainMap />} />
            <Route path="slider" element={<TimeSlider />} />
            <Route path="phan-anh" element={<CitizenPortal />} />
            <Route path="kien-thuc" element={<Knowledge />} />
            <Route path="dang-nhap" element={<Login />} />
            <Route path="dang-ky" element={<Register />} />
            <Route
              path="dashboard"
              element={
                <Protected roles={['ROLE_ADMIN', 'ROLE_INSPECTOR']}>
                  <AdminDashboard />
                </Protected>
              }
            />
            <Route
              path="van-hanh"
              element={
                <Protected roles={['ROLE_ADMIN', 'ROLE_INSPECTOR']}>
                  <StaffOps />
                </Protected>
              }
            />
            <Route
              path="du-lieu"
              element={
                <Protected roles={['ROLE_ADMIN', 'ROLE_INSPECTOR']}>
                  <DataCenter />
                </Protected>
              }
            />
            <Route
              path="bao-cao"
              element={
                <Protected roles={['ROLE_ADMIN', 'ROLE_INSPECTOR']}>
                  <ReportsHub />
                </Protected>
              }
            />
            <Route
              path="nguoi-dung"
              element={
                <Protected roles={['ROLE_ADMIN']}>
                  <UsersPage />
                </Protected>
              }
            />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
