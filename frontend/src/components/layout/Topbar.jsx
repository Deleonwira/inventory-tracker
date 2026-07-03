import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSidebar } from '../../contexts/SidebarContext';
import { mockNotifications } from '../../api/mockData';
import { getInitials, formatRelative, cn } from '../../utils/helpers';
import { Menu, Bell, LogOut, User, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function Topbar() {
  const { user, logout } = useAuth();
  const { toggleMobile } = useSidebar();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = mockNotifications.filter(n => !n.dibaca).length;

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const notifDots = { warning: 'bg-[#ff9f0a]', danger: 'bg-[#ff3b30]', info: 'bg-[#007aff]', success: 'bg-[#34c759]' };

  const dropdownAnim = {
    initial: { opacity: 0, y: 6, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 6, scale: 0.97 },
    transition: { duration: 0.18, ease: [0.25, 0.1, 0.25, 1] },
  };

  return (
    <header className="sticky top-0 z-20 bg-white/70 backdrop-blur-xl border-b border-black/[0.06]">
      <div className="flex items-center justify-between h-[72px] px-6 lg:px-8">
        <button onClick={toggleMobile} className="lg:hidden p-2 rounded-[10px] hover:bg-black/[0.04] text-slate-500 active:scale-97 active:opacity-85 transition-all duration-150">
          <Menu size={20} />
        </button>
        <div className="hidden lg:block" />

        <div className="flex items-center gap-1">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => { setNotifOpen(p => !p); setProfileOpen(false); }}
              className="relative p-2.5 rounded-full hover:bg-black/[0.04] text-slate-500 transition-colors active:scale-97 active:opacity-85 transition-all duration-150"
            >
              <Bell size={18} strokeWidth={1.8} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-[18px] h-[18px] bg-[#ff3b30] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div {...dropdownAnim}
                  className="absolute right-0 top-full mt-2 w-[340px] bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-black/[0.08] border border-black/[0.06] overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-black/[0.04]">
                    <h4 className="text-[13px] font-semibold text-slate-900">Notifikasi</h4>
                  </div>
                  <div className="max-h-[320px] overflow-y-auto">
                    {mockNotifications.map(n => (
                      <div key={n.id} className={cn(
                        'flex gap-3 px-4 py-3 border-b border-black/[0.03] hover:bg-black/[0.02] cursor-pointer transition-colors',
                        !n.dibaca && 'bg-[#007aff]/[0.04]'
                      )}>
                        <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', notifDots[n.tipe])} />
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-semibold text-slate-800">{n.judul}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.pesan}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{formatRelative(n.waktu)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 border-t border-black/[0.04]">
                    <button className="w-full text-center text-[12px] font-medium text-[#007aff] hover:text-[#0066d6] py-1">
                      Lihat Semua
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => { setProfileOpen(p => !p); setNotifOpen(false); }}
              className="flex items-center gap-2 pl-2 pr-2 py-1.5 rounded-full hover:bg-black/[0.04] transition-colors active:scale-97 active:opacity-85 transition-all duration-150"
            >
              <div className="w-[32px] h-[32px] bg-gradient-to-br from-[#007aff] to-[#5856d6] rounded-full flex items-center justify-center text-white text-[11px] font-semibold">
                {getInitials(user?.name)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-[13px] font-medium text-slate-800 leading-tight">{user?.name}</p>
                <p className="text-[10px] text-slate-400 capitalize leading-tight">{user?.role}</p>
              </div>
              <ChevronDown size={13} className="text-slate-400 hidden sm:block" />
            </button>
            <AnimatePresence>
              {profileOpen && (
                <motion.div {...dropdownAnim}
                  className="absolute right-0 top-full mt-2 w-[180px] bg-white/95 backdrop-blur-xl rounded-xl shadow-xl shadow-black/[0.08] border border-black/[0.06] overflow-hidden py-1"
                >
                  <button className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 hover:bg-black/[0.04] transition-colors">
                    <User size={15} strokeWidth={1.8} /> Profil Saya
                  </button>
                  <div className="h-px bg-black/[0.06] mx-3 my-0.5" />
                  <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#ff3b30] hover:bg-red-50/60 transition-colors">
                    <LogOut size={15} strokeWidth={1.8} /> Keluar
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
