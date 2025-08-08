import React from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
// Pada bagian import, tambahkan atau gunakan ikon lain
import { Camera, Star, ArrowRight, Tag, Clock, CreditCard, ShoppingCart } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const UserServiceCard = ({ service }) => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const formatCurrency = (amount) => {
    // Menggunakan Intl.NumberFormat langsung tanpa perlu replace
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
      currencyDisplay: 'code' // Menggunakan kode mata uang (IDR) bukan simbol
    }).format(amount).replace('IDR', 'Rp')
  }

  const getMediaUrl = (mediaItem) => {
    if (!mediaItem || !mediaItem.url_media) return null
    
    const baseUrl = import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace('/api', '')
      : 'http://localhost:5000'
      
    return `${baseUrl}/uploads/${mediaItem.tipe === 'gambar' ? 'images' : 'videos'}/${mediaItem.url_media}`
  }

  const getCategoryLabel = (category) => {
    const categoryMap = {
      'prewedding': 'Prewedding',
      'product': 'Product',
      'graduation': 'Graduation',
      'corporate_event': 'Corporate Event',
      'event': 'Event'
    }
    return categoryMap[category] || category
  }

  // Placeholder images for different categories
  const placeholderImages = {
    'prewedding': 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg',
    'Product': 'https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg',
    'graduation': 'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg',
    'corporate_event': 'https://images.pexels.com/photos/2566581/pexels-photo-2566581.jpeg',
    'event': 'https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg',  
    'default': 'https://images.pexels.com/photos/1092671/pexels-photo-1092671.jpeg'
  }

  const handleOrder = () => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu untuk memesan layanan')
      navigate('/pengguna/login')
      return
    }
    navigate('/pengguna/pemesanan/baru', { state: { layananId: service.id } })
  }

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="group bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all h-full flex flex-col"
    >
      <div className="relative h-56 overflow-hidden">
        {service.media_url ? (
          <img 
            src={service.media_url} 
            alt={service.nama_layanan}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : service.url_media ? (
          <img 
            src={getMediaUrl(service)} 
            alt={service.nama_layanan}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <img 
            src={placeholderImages[service.kategori] || placeholderImages.default}
            alt={service.nama_layanan}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        )}
        
        {/* Category badge */}
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
          <div className="flex items-center">
            <Tag className="w-3 h-3 mr-1" />
            {getCategoryLabel(service.kategori)}
          </div>
        </div>
        
        {/* Unggulan badge */}
        {service.unggulan && (
          <div className="absolute top-4 right-4 bg-yellow-500 text-white text-xs px-3 py-1.5 rounded-full flex items-center">
            <Star className="w-3 h-3 mr-1 fill-current" />
            Unggulan
          </div>
        )}
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {service.nama_layanan}
        </h3>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4 mr-2 text-primary-600 dark:text-primary-400" />
            <span>{service.durasi_pengerjaan}</span>
          </div>
          
          <div className="flex items-center text-gray-600 dark:text-gray-400">
            <CreditCard className="w-4 h-4 mr-2 text-primary-600 dark:text-primary-400" />
            <span>Mulai dari {formatCurrency(service.harga_minimal)}</span>
          </div>
        </div>
        
        <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 flex-1">
          {service.deskripsi || 'Layanan fotografi profesional untuk kebutuhan Anda. Dapatkan hasil terbaik dengan tim fotografer berpengalaman kami.'}
        </p>
        
        <div className="mt-auto flex flex-col space-y-2">
          <Link 
            to={`/pengguna/layanan/${service.slug}`}
          >
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <span className="mr-2">Lihat Detail</span>
              <ArrowRight className="w-4 h-4" />
            </motion.div>
          </Link>
          
          <motion.div
            onClick={handleOrder}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="mr-2">Pesan Sekarang</span>
            <ShoppingCart className="w-4 h-4" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default UserServiceCard
