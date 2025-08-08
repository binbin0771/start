import React, { useState, useEffect, createContext, useContext } from 'react'
import { api } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      const checkAuth = async () => {
        try {
          const token = localStorage.getItem('token')
          if (token) {
            // Validasi format token
            const tokenParts = token.split('.')
            if (tokenParts.length !== 3) {
              throw new Error('Invalid token format')
            }
            
            // Cek apakah token expired
            try {
              const payload = JSON.parse(atob(tokenParts[1]))
              const currentTime = Date.now() / 1000
              
              if (payload.exp && payload.exp < currentTime) {
                throw new Error('Token expired')
              }
              
              console.log('Token payload:', {
                id: payload.id,
                email: payload.email,
                role: payload.role,
                exp: new Date(payload.exp * 1000)
              })
            } catch (decodeError) {
              console.error('Token decode error:', decodeError)
              throw new Error('Invalid token')
            }
            
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`
            const response = await api.get('/auth/me')
            
            console.log('User data from /auth/me:', response.data.data)
            setUser(response.data.data)
          }
        } catch (error) {
          console.error('Auth check error:', error)
          
          // Clear invalid token
          localStorage.removeItem('token')
          delete api.defaults.headers.common['Authorization']
          setUser(null)
          
          // Show error message
          if (error.response?.status === 401 || error.response?.status === 403) {
            toast.error('Sesi Anda telah berakhir. Silakan login ulang.')
          }
        } finally {
          setLoading(false)
        }
      }

      checkAuth()
    }, [])

    const login = async (email, password) => {
      try {
        const response = await api.post('/auth/login', { email, password })
        const { user, token } = response.data.data
        
        console.log('Login response:', { user, token: token.substring(0, 20) + '...' })
        
        localStorage.setItem('token', token)
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        setUser(user)
        
        return { success: true, user }
      } catch (error) {
        console.error('Login error:', error)
        return { 
          success: false, 
          error: error.response?.data?.message || 'Login failed' 
        }
      }
    }

    // Tambahkan fungsi register
    const register = async (userData) => {
      try {
        const response = await api.post('/auth/register', userData)
        const { user, token } = response.data.data
        
        localStorage.setItem('token', token)
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        setUser(user)
        
        return { success: true, user }
      } catch (error) {
        return { 
          success: false, 
          error: error.response?.data?.message || 'Registration failed' 
        }
      }
    }

    const logout = () => {
      localStorage.removeItem('token')
      delete api.defaults.headers.common['Authorization']
      setUser(null)
      
      // Tidak menggunakan navigate di sini
      // Kita akan menangani navigasi di komponen yang memanggil logout
      return user?.role === 'admin' ? '/admin/login' : '/pengguna/login'
    }

    return {
      user,
      setUser, // Tambahkan ini
      loading,
      isAuthenticated: !!user,
      login,
      logout,
      register // Pastikan register diekspos di sini
    }
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const auth = useAuth()
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}