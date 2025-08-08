import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, LogIn, Mail, Lock, CheckCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const { login } = useAuth()
  const navigate = useNavigate()

  // Slide images and content
  const slides = [
    {
      image: "https://images.pexels.com/photos/1264210/pexels-photo-1264210.jpeg",
      title: "Admin Control Panel",
      description: "Kelola konten dan layanan",
      gradient: "from-blue-600/80 to-blue-800/80"
    },
    {
      image: "https://images.pexels.com/photos/3584994/pexels-photo-3584994.jpeg",
      title: "Admin Control Panel",
      description: "Pantau pengguna, layanan, dan Pemesanaan",
      gradient: "from-green-600/80 to-emerald-800/80"
    }
  ]

  // Auto slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const result = await login(formData.email, formData.password)
      
      if (result.success) {
        toast.success('Login berhasil!')
        navigate('/admin/dashboard')
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('Terjadi kesalahan saat login')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden flex">
        {/* Left side - Form */}
        <div className="w-full md:w-1/2 p-6 sm:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-5 flex items-center justify-center"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center shadow-md mr-3">
              <span className="text-lg font-bold text-white">M</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              MKVI Admin Panel
            </h1>
          </motion.div>

          {/* Login Form */}
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onSubmit={handleSubmit}
            className="space-y-3"
          >
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-4 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm"
                  placeholder="admin@mkvi.com"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-600 text-white py-2.5 px-4 rounded-lg hover:bg-primary-700 transition-all font-medium text-sm shadow-md disabled:opacity-50 mt-3"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Logging in...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <span>Login</span>
                </div>
              )}
            </motion.button>

            {/* Demo Credentials */}
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-600 dark:text-gray-400 text-center mb-1">
                Demo Credentials:
              </p>
              <div className="text-xs text-gray-500 dark:text-gray-500 text-center space-y-1">
                <p>Email: binbin@gmail.com</p>
                <p>Password: binbin</p>
              </div>
            </div>
          </motion.form>
        </div>
        
        {/* Right side - Image Slider */}
        <div className="hidden md:block md:w-1/2 relative overflow-hidden">
          {slides.map((slide, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: currentSlide === index ? 1 : 0,
                zIndex: currentSlide === index ? 10 : 0
              }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0"
            >
              <img 
                src={slide.image} 
                alt={slide.title} 
                className="w-full h-full object-cover"
              />
              <div className={`absolute inset-0 bg-gradient-to-br ${slide.gradient} flex flex-col justify-center p-8`}>
                <h2 className="text-3xl font-bold text-white mb-3">{slide.title}</h2>
                <p className="text-white/90 mb-6 text-base">{slide.description}</p>
                
                {/* Features */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-300 mt-0.5" />
                    <span className="text-white/90 text-sm">Kelola Akun Pengguna</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-300 mt-0.5" />
                    <span className="text-white/90 text-sm">Penawaran Layanan Kontrol</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-300 mt-0.5" />
                    <span className="text-white/90 text-sm">Pantau Pemesanaan</span>
                  </div>
                </div>
                
                {/* Dot indicators */}
                <div className="flex space-x-3 mt-auto">
                  {slides.map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-2 h-2 rounded-full ${currentSlide === i ? 'bg-white' : 'bg-white/30'} transition-all duration-300`}
                      onClick={() => setCurrentSlide(i)}
                      style={{ cursor: 'pointer' }}
                    ></div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LoginPage