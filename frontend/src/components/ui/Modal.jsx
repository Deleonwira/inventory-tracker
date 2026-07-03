import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, size = 'md', footer }) {
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-6xl' };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            className={`relative bg-white rounded-2xl shadow-2xl shadow-black/[0.12] w-full ${sizes[size]} max-h-[85vh] flex flex-col overflow-hidden`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06]">
              <h3 className="text-[15px] font-semibold text-slate-900 tracking-tight">{title}</h3>
              <button onClick={onClose} className="p-1.5 rounded-full hover:bg-black/[0.05] text-slate-400 hover:text-slate-600 transition-colors">
                <X size={16} strokeWidth={2} />
              </button>
            </div>
            {/* Body */}
            <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
            {/* Footer */}
            {footer && <div className="px-6 py-4 border-t border-black/[0.06] flex justify-end gap-2.5">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Konfirmasi', variant = 'danger' }) {
  const btnClass = {
    danger: 'inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#ff3b30] text-white hover:bg-[#d63027]',
    warning: 'inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#ff9f0a] text-white hover:bg-[#e68a00]',
    primary: 'inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm"
      footer={
        <>
          <button onClick={onClose} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-black/5 text-[#1c1c1e] hover:bg-black/10">Batal</button>
          <button onClick={() => { onConfirm(); onClose(); }} className={btnClass[variant]}>{confirmText}</button>
        </>
      }
    >
      <p className="text-[14px] text-slate-600 leading-relaxed">{message}</p>
    </Modal>
  );
}
