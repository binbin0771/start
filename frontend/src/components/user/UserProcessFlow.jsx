import React from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Clock, XCircle, Lock } from 'lucide-react'

const UserProcessFlow = ({ 
  pemesananStatus, 
  meetingStatus, 
  paymentStatus,
  className = '' 
}) => {
  // Define process steps
  const steps = [
    {
      id: 'pemesanan',
      label: 'Pemesanan',
      status: pemesananStatus,
      isCompleted: pemesananStatus === 'tervalidasi',
      isActive: pemesananStatus === 'menunggu_validasi_admin',
      isError: pemesananStatus === 'dibatalkan',
      isLocked: false
    },
    {
      id: 'meeting',
      label: 'Meeting',
      status: meetingStatus,
      isCompleted: meetingStatus === 'selesai',
      isActive: meetingStatus === 'dijadwalkan',
      isError: meetingStatus === 'dibatalkan',
      isLocked: pemesananStatus !== 'tervalidasi'
    },
    {
      id: 'payment',
      label: 'Pembayaran',
      status: paymentStatus,
      isCompleted: paymentStatus === 'lunas',
      isActive: paymentStatus === 'pending',
      isError: paymentStatus === 'gagal',
      isLocked: meetingStatus !== 'selesai'
    }
  ];
  
  return (
    <div className={`${className}`}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step */}
            <div className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.2 }}
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  step.isError ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                  step.isCompleted ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                  step.isActive ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 
                  step.isLocked ? 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500 opacity-50' :
                  'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                }`}
              >
                {step.isError ? (
                  <XCircle className="w-6 h-6" />
                ) : step.isCompleted ? (
                  <CheckCircle className="w-6 h-6" />
                ) : step.isLocked ? (
                  <Lock className="w-6 h-6" />
                ) : (
                  <Clock className="w-6 h-6" />
                )}
              </motion.div>
              
              <div className="mt-2 text-center">
                <div className={`text-sm font-medium ${
                  step.isLocked ? 'text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-white'
                }`}>
                  {step.label}
                </div>
                <div className={`text-xs ${
                  step.isError ? 'text-red-500 dark:text-red-400' :
                  step.isCompleted ? 'text-green-500 dark:text-green-400' :
                  step.isActive ? 'text-blue-500 dark:text-blue-400' :
                  'text-gray-400 dark:text-gray-500'
                }`}>
                  {step.isError ? 'Gagal' :
                   step.isCompleted ? 'Selesai' :
                   step.isActive ? 'Aktif' :
                   step.isLocked ? 'Terkunci' : 'Menunggu'}
                </div>
              </div>
            </div>
            
            {/* Connector */}
            {index < steps.length - 1 && (
              <motion.div 
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: index * 0.2 + 0.1, duration: 0.5 }}
                className={`flex-1 h-0.5 mx-2 origin-left ${
                  steps[index].isCompleted && steps[index+1].isCompleted ? 'bg-green-500 dark:bg-green-600' :
                  steps[index].isCompleted && steps[index+1].isActive ? 'bg-blue-500 dark:bg-blue-600' :
                  steps[index].isCompleted && steps[index+1].isError ? 'bg-red-500 dark:bg-red-600' : 
                  steps[index+1].isLocked ? 'bg-gray-300 dark:bg-gray-700 opacity-50' :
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

export default UserProcessFlow