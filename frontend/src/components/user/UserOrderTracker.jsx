import React from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Clock, XCircle, Lock, Package } from 'lucide-react'

const UserOrderTracker = ({ status, createdAt, validatedAt, cancelledAt, meetingStatus, paymentStatus, hasilAkhirStatus }) => {
  const steps = [
    { 
      id: 'created', 
      label: 'Pemesanan Dibuat', 
      date: createdAt,
      completed: true,
      icon: CheckCircle
    },
    { 
      id: 'validated', 
      label: 'Tervalidasi Admin', 
      date: validatedAt,
      completed: status === 'tervalidasi',
      current: status === 'menunggu_validasi_admin',
      icon: status === 'tervalidasi' ? CheckCircle : Clock
    },
    { 
      id: 'meeting', 
      label: 'Meeting', 
      date: null,
      completed: meetingStatus === 'selesai',
      current: status === 'tervalidasi' && (!meetingStatus || meetingStatus === 'dijadwalkan'),
      disabled: status !== 'tervalidasi',
      icon: meetingStatus === 'selesai' ? CheckCircle : status !== 'tervalidasi' ? Lock : Clock
    },
    { 
      id: 'payment', 
      label: 'Pembayaran', 
      date: null,
      completed: paymentStatus === 'lunas',
      current: meetingStatus === 'selesai' && (!paymentStatus || paymentStatus === 'pending'),
      disabled: meetingStatus !== 'selesai',
      icon: paymentStatus === 'lunas' ? CheckCircle : meetingStatus !== 'selesai' ? Lock : Clock
    },
    { 
      id: 'hasil_akhir', 
      label: 'Hasil Akhir', 
      date: null,
      completed: hasilAkhirStatus === 'terkirim',
      current: paymentStatus === 'lunas' && hasilAkhirStatus && hasilAkhirStatus !== 'terkirim',
      disabled: paymentStatus !== 'lunas',
      icon: hasilAkhirStatus === 'terkirim' ? CheckCircle : paymentStatus !== 'lunas' ? Lock : hasilAkhirStatus ? Clock : Lock
    },
    { 
      id: 'cancelled', 
      label: 'Dibatalkan', 
      date: cancelledAt,
      completed: status === 'dibatalkan',
      icon: XCircle,
      error: status === 'dibatalkan'
    }
  ].filter(step => {
    // Only show cancelled step if the order is cancelled
    if (step.id === 'cancelled') {
      return status === 'dibatalkan';
    }
    return true;
  });

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="py-6">
      <div className="flex items-center">
        {steps.map((step, i) => (
          <React.Fragment key={step.id}>
            {/* Step */}
            <div className="relative flex flex-col items-center flex-1">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.2 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step.error ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                  step.completed ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                  step.current ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 
                  step.disabled ? 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500 opacity-50' :
                  'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                } ${
                  step.id === 'hasil_akhir' && hasilAkhirStatus === 'dalam_proses' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' :
                  step.id === 'hasil_akhir' && hasilAkhirStatus === 'selesai' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                  step.id === 'hasil_akhir' && hasilAkhirStatus === 'siap_kirim' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : ''
                }`}
              >
                <step.icon className="w-5 h-5" />
              </motion.div>
              
              <div className="mt-2 text-center">
                <div className={`text-sm font-medium ${
                  step.disabled ? 'text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-white'
                }`}>
                  {step.label}
                </div>
                <div className={`text-xs ${
                  step.disabled ? 'text-gray-400 dark:text-gray-600' : 'text-gray-500 dark:text-gray-400'
                } mt-1`}>
                  {step.id === 'hasil_akhir' && hasilAkhirStatus ? (
                    hasilAkhirStatus === 'dalam_proses' ? 'Dalam Proses' :
                    hasilAkhirStatus === 'selesai' ? 'Selesai' :
                    hasilAkhirStatus === 'siap_kirim' ? 'Siap Kirim' :
                    hasilAkhirStatus === 'terkirim' ? 'Terkirim' : 'Menunggu'
                  ) : (
                    formatDate(step.date)
                  )}
                </div>
              </div>
            </div>
            
            {/* Connector */}
            {i < steps.length - 1 && (
              <motion.div 
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: i * 0.2 + 0.1, duration: 0.5 }}
                className={`flex-1 h-0.5 mx-2 origin-left ${
                  steps[i].completed && steps[i+1].completed ? 'bg-green-500 dark:bg-green-600' :
                  steps[i].completed && steps[i+1].current ? 'bg-blue-500 dark:bg-blue-600' :
                  steps[i].completed && steps[i+1].id === 'hasil_akhir' && hasilAkhirStatus ? 'bg-yellow-500 dark:bg-yellow-600' :
                  steps[i].completed && steps[i+1].error ? 'bg-red-500 dark:bg-red-600' : 
                  steps[i+1].disabled ? 'bg-gray-300 dark:bg-gray-700 opacity-50' :
                  'bg-gray-300 dark:bg-gray-700'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

export default UserOrderTracker