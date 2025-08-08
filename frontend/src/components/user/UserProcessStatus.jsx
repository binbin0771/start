import React from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Clock, XCircle, AlertTriangle, Lock } from 'lucide-react'

const UserProcessStatus = ({ status, type = 'pemesanan', className = '' }) => {
  let icon, color, bgColor, text;
  
  switch (type) {
    case 'pemesanan':
      if (status === 'tervalidasi') {
        icon = CheckCircle;
        color = 'text-green-600 dark:text-green-400';
        bgColor = 'bg-green-100 dark:bg-green-900/30';
        text = 'Pemesanan Tervalidasi';
      } else if (status === 'menunggu_validasi_admin') {
        icon = Clock;
        color = 'text-yellow-600 dark:text-yellow-400';
        bgColor = 'bg-yellow-100 dark:bg-yellow-900/30';
        text = 'Menunggu Validasi Admin';
      } else if (status === 'dibatalkan') {
        icon = XCircle;
        color = 'text-red-600 dark:text-red-400';
        bgColor = 'bg-red-100 dark:bg-red-900/30';
        text = 'Pemesanan Dibatalkan';
      } else {
        icon = AlertTriangle;
        color = 'text-gray-600 dark:text-gray-400';
        bgColor = 'bg-gray-100 dark:bg-gray-900/30';
        text = 'Status Tidak Diketahui';
      }
      break;
      
    case 'meeting':
      if (status === 'selesai') {
        icon = CheckCircle;
        color = 'text-green-600 dark:text-green-400';
        bgColor = 'bg-green-100 dark:bg-green-900/30';
        text = 'Meeting Selesai';
      } else if (status === 'dijadwalkan') {
        icon = Clock;
        color = 'text-blue-600 dark:text-blue-400';
        bgColor = 'bg-blue-100 dark:bg-blue-900/30';
        text = 'Meeting Dijadwalkan';
      } else if (status === 'dibatalkan') {
        icon = XCircle;
        color = 'text-red-600 dark:text-red-400';
        bgColor = 'bg-red-100 dark:bg-red-900/30';
        text = 'Meeting Dibatalkan';
      } else if (status === 'locked') {
        icon = Lock;
        color = 'text-gray-600 dark:text-gray-400';
        bgColor = 'bg-gray-100 dark:bg-gray-900/30';
        text = 'Meeting Terkunci';
      } else {
        icon = AlertTriangle;
        color = 'text-gray-600 dark:text-gray-400';
        bgColor = 'bg-gray-100 dark:bg-gray-900/30';
        text = 'Belum Ada Meeting';
      }
      break;
      
    case 'pembayaran':
      if (status === 'lunas') {
        icon = CheckCircle;
        color = 'text-green-600 dark:text-green-400';
        bgColor = 'bg-green-100 dark:bg-green-900/30';
        text = 'Pembayaran Lunas';
      } else if (status === 'pending') {
        icon = Clock;
        color = 'text-yellow-600 dark:text-yellow-400';
        bgColor = 'bg-yellow-100 dark:bg-yellow-900/30';
        text = 'Menunggu Verifikasi';
      } else if (status === 'gagal') {
        icon = XCircle;
        color = 'text-red-600 dark:text-red-400';
        bgColor = 'bg-red-100 dark:bg-red-900/30';
        text = 'Pembayaran Gagal';
      } else if (status === 'locked') {
        icon = Lock;
        color = 'text-gray-600 dark:text-gray-400';
        bgColor = 'bg-gray-100 dark:bg-gray-900/30';
        text = 'Pembayaran Terkunci';
      } else {
        icon = AlertTriangle;
        color = 'text-gray-600 dark:text-gray-400';
        bgColor = 'bg-gray-100 dark:bg-gray-900/30';
        text = 'Belum Ada Pembayaran';
      }
      break;
      
    default:
      icon = AlertTriangle;
      color = 'text-gray-600 dark:text-gray-400';
      bgColor = 'bg-gray-100 dark:bg-gray-900/30';
      text = 'Status Tidak Diketahui';
  }
  
  const Icon = icon;
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center p-3 rounded-lg ${bgColor} ${className}`}
    >
      <Icon className={`w-5 h-5 mr-2 ${color}`} />
      <span className={`text-sm font-medium ${color}`}>{text}</span>
    </motion.div>
  )
}

export default UserProcessStatus