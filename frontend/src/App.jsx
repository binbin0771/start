import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from './hooks/useAuth'
import { ThemeProvider } from './contexts/ThemeContext'
import LoadingScreen from './components/LoadingScreen'
import LoginPage from './pages/LoginPage'
import DashboardLayout from './components/layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import PenggunaPage from './pages/PenggunaPage'
import LayananPage from './pages/LayananPage'
import LayananMediaPage from './pages/LayananMediaPage'
import PemesananPage from './pages/PemesananPage'
import MeetingPage from './pages/MeetingPage'
import PembayaranPage from './pages/PembayaranPage'
import HasilAkhirPage from './pages/HasilAkhirPage'
import RekapPage from './pages/RekapPage'
import SettingsPage from './pages/SettingsPage'
import UserLayout from './pages/user/UserLayout'
import UserHomePage from './pages/user/UserHomePage'
import UserPortfolioPage from './pages/user/UserPortfolioPage'
import UserSejarahPage from './pages/user/UserSejarahPage'
import UserBantuanPage from './pages/user/UserBantuanPage'
import UserLayananPage from './pages/user/UserLayananPage'
import UserLayananDetailPage from './pages/user/UserLayananDetailPage'
import UserLoginPage from './pages/user/UserLoginPage'
import UserRegisterPage from './pages/user/UserRegisterPage'
import UserPemesananPage from './pages/user/UserPemesananPage'
import UserPemesananBaruPage from './pages/user/UserPemesananBaruPage'
import UserMeetingPage from './pages/user/UserMeetingPage'
import UserPembayaranPage from './pages/user/UserPembayaranPage'
import UserProfilPage from './pages/user/UserProfilPage'
import UserTrackingPage from './pages/user/UserTrackingPage'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const { user, isAuthenticated, loading } = useAuth()

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen />
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="loading-dots">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
      </div>
    )
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <AnimatePresence mode="wait">
          <Routes>
            {/* Redirect dari /login ke /admin/login */}
            <Route path="/login" element={<Navigate to="/admin/login" replace />} />
            
            <Route 
              path="/admin/login" 
              element={
                !isAuthenticated ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <LoginPage />
                  </motion.div>
                ) : user?.role === 'admin' ? (
                  <Navigate to="/admin/dashboard" replace />
                ) : (
                  // Jika sudah login sebagai pengguna biasa, tampilkan halaman logout
                  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
                      <div className="text-center">
                        <div className="mb-4">
                          <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-8 h-8 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                          </div>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Akses Admin Diperlukan</h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">Anda sedang login sebagai pengguna biasa. Silakan logout terlebih dahulu untuk mengakses halaman admin.</p>
                        <div className="space-y-3">
                          <button 
                            onClick={() => {
                              localStorage.removeItem('token')
                              delete api.defaults.headers.common['Authorization']
                              window.location.reload()
                            }}
                            className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                          >
                            Logout dan Login sebagai Admin
                          </button>
                          <button 
                            onClick={() => window.location.href = '/pengguna/beranda'}
                            className="w-full bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                          >
                            Kembali ke Halaman Pengguna
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              } 
            />
            
            {/* Admin Routes */}
            <Route 
              path="/admin/*" 
              element={
                isAuthenticated && user?.role === 'admin' ? (
                  <DashboardLayout>
                    <Routes>
                      <Route path="dashboard" element={<Dashboard />} />
                      <Route path="pengguna" element={<PenggunaPage />} />
                      <Route path="layanan" element={<LayananPage />} />
                      <Route path="layanan-media" element={<LayananMediaPage />} />
                      <Route path="pemesanan" element={<PemesananPage />} />
                      <Route path="meeting" element={<MeetingPage />} />
                      <Route path="hasil-akhir" element={<HasilAkhirPage />} />
                      <Route path="pembayaran" element={<PembayaranPage />} />
                      <Route path="rekap" element={<RekapPage />} />
                      <Route path="settings" element={<SettingsPage />} />
                      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                    </Routes>
                  </DashboardLayout>
                ) : (
                  <Navigate to="/admin/login" replace />
                )
              } 
            />
            
            {/* User Login dan Register Routes - harus di atas user layout */}
            <Route path="/pengguna/login" element={<UserLoginPage />} />
            <Route path="/pengguna/register" element={<UserRegisterPage />} />
            
            {/* User Website Routes */}
            <Route path="/pengguna" element={<UserLayout />}>
              <Route index element={<Navigate to="/pengguna/beranda" replace />} />
              <Route path="beranda" element={<UserHomePage />} />
              <Route path="portfolio" element={<UserPortfolioPage />} />
              <Route path="sejarah" element={<UserSejarahPage />} />
              <Route path="bantuan" element={<UserBantuanPage />} />
              <Route path="layanan" element={<UserLayananPage />} />
              <Route path="layanan/:slug" element={<UserLayananDetailPage />} />
              <Route path="pemesanan" element={<UserPemesananPage />} />
              <Route path="pemesanan/baru" element={<UserPemesananBaruPage />} />
              <Route path="meeting" element={<UserMeetingPage />} />
              <Route path="pembayaran/:pemesananId" element={<UserPembayaranPage />} />
              <Route path="profil" element={<UserProfilPage />} />
              <Route path="tracking" element={<UserTrackingPage />} />
            </Route>
            
            {/* Default redirect - hanya untuk root path */}
            <Route path="/" element={<Navigate to="/pengguna/beranda" replace />} />
            
            {/* 404 fallback */}
            <Route path="*" element={<Navigate to="/pengguna/beranda" replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </ThemeProvider>
  )
}

export default App
