import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Archive, Lock, User, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      await login(data.username, data.password);
      toast.success('Login berhasil!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Login gagal');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f5f5f7]">
      {/* Left — Branding */}
      <div className="hidden lg:flex lg:w-[52%] bg-[#1c1c1e] relative overflow-hidden items-center justify-center">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#007aff]/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] bg-[#5856d6]/15 rounded-full blur-[120px]" />
          <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] bg-[#34c759]/10 rounded-full blur-[80px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative z-10 px-16 max-w-lg"
        >
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-gradient-to-br from-[#007aff] to-[#5856d6] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Archive size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-white text-lg font-semibold tracking-tight">SGS Arsip</h1>
              <p className="text-white/40 text-[12px]">Document Management System</p>
            </div>
          </div>

          <h2 className="text-white text-[40px] font-bold leading-[1.1] tracking-tight mb-5">
            Kelola arsip<br />
            <span className="bg-gradient-to-r from-[#007aff] to-[#5ac8fa] bg-clip-text text-transparent">
              lebih cerdas.
            </span>
          </h2>
          <p className="text-white/50 text-[15px] leading-relaxed mb-12">
            Platform digital terpusat untuk pengelolaan arsip dokumen perusahaan secara efisien, aman, dan terstruktur.
          </p>

          <div className="flex gap-10">
            {[
              { value: '1,247', label: 'Total Arsip' },
              { value: '98.5%', label: 'Digital' },
              { value: '99.9%', label: 'Uptime' },
            ].map(s => (
              <div key={s.label}>
                <p className="text-white text-[24px] font-bold tracking-tight">{s.value}</p>
                <p className="text-white/30 text-[11px] uppercase tracking-wider mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right — Form */}
      <div className="w-full lg:w-[48%] flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full max-w-[380px]"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10 justify-center">
            <div className="w-10 h-10 bg-gradient-to-br from-[#007aff] to-[#5856d6] rounded-xl flex items-center justify-center">
              <Archive size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold text-slate-900 tracking-tight">SGS Arsip</h1>
              <p className="text-[10px] text-slate-400">Document Management System</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-[28px] font-bold text-slate-900 tracking-tight">Masuk</h2>
            <p className="text-slate-400 mt-1 text-[14px]">Masuk ke akun Anda untuk melanjutkan</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Username</label>
              <div className="relative">
                <User size={16} strokeWidth={1.8} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('username', { required: 'Username wajib diisi' })}
                  type="text" placeholder="Masukkan username"
                  className="w-full px-4 py-3 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight pl-10"
                />
              </div>
              {errors.username && <p className="flex items-center gap-1 text-[12px] text-[#ff3b30] mt-1.5"><AlertCircle size={12} />{errors.username.message}</p>}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} strokeWidth={1.8} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('password', { required: 'Password wajib diisi' })}
                  type={showPassword ? 'text' : 'password'} placeholder="Masukkan password"
                  className="w-full px-4 py-3 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight pl-10 pr-11"
                />
                <button type="button" onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0.5">
                  {showPassword ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
                </button>
              </div>
              {errors.password && <p className="flex items-center gap-1 text-[12px] text-[#ff3b30] mt-1.5"><AlertCircle size={12} />{errors.password.message}</p>}
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-[11px] bg-[#007aff] hover:bg-[#0066d6] text-white text-[14px] font-semibold rounded-[12px] transition-all duration-200 shadow-sm shadow-blue-500/20 disabled:opacity-60 flex items-center justify-center gap-2 active:scale-97 active:opacity-85 transition-all duration-150"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Memproses...</>
              ) : 'Masuk'}
            </button>
          </form>

          {/* Demo */}
          <div className="mt-10 p-4 bg-black/[0.02] rounded-2xl border border-black/[0.04]">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Demo Akun</p>
            <div className="space-y-1.5 text-[13px] text-slate-500">
              <p><span className="font-medium text-slate-700">Admin:</span> admin / admin123</p>
              <p><span className="font-medium text-slate-700">Arsiparis:</span> arsiparis / arsip123</p>
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-400 mt-8">© 2026 SGS Document Management System</p>
        </motion.div>
      </div>
    </div>
  );
}
