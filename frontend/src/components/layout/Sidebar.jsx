import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebar } from '../../contexts/SidebarContext';
import {
  LayoutDashboard, FileInput, FolderTree, ScanLine, BookOpen, Wrench,
  Timer, MapPin, ClipboardList, BarChart3, Settings, X, Archive, PanelLeftClose, PanelLeft,
} from 'lucide-react';
import { cn } from '../../utils/helpers';

const menuItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'Penerimaan Dokumen', icon: FileInput, path: '/penerimaan' },
  { label: 'Klasifikasi Arsip', icon: FolderTree, path: '/klasifikasi' },
  { label: 'Alih Media Digital', icon: ScanLine, path: '/alih-media' },
  { label: 'Peminjaman Arsip', icon: BookOpen, path: '/peminjaman' },
  { label: 'Pemeliharaan Arsip', icon: Wrench, path: '/pemeliharaan' },
  { label: 'Retensi & Disposal', icon: Timer, path: '/retensi' },
  { label: 'Alih Lokasi Arsip', icon: MapPin, path: '/alih-lokasi' },
  { label: 'Audit Trail', icon: ClipboardList, path: '/audit-trail' },
  { label: 'Laporan', icon: BarChart3, path: '/laporan' },
  { label: 'Pengaturan', icon: Settings, path: '/pengaturan' },
];

export default function Sidebar() {
  const { collapsed, toggle, mobileOpen, closeMobile } = useSidebar();
  const location = useLocation();

  const sidebarContent = (
    <div className={cn(
      'h-full flex flex-col transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]',
      collapsed ? 'w-[76px]' : 'w-[260px]'
    )}>
      {/* Logo Area */}
      <div className={cn(
        'flex items-center h-[72px] px-5 flex-shrink-0',
        collapsed ? 'justify-center' : 'gap-3.5'
      )}>
        <div className="w-[36px] h-[36px] bg-gradient-to-br from-[#007aff] to-[#0055d4] rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-500/20">
          <Archive size={18} className="text-white" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden">
            <h1 className="text-[14px] font-bold text-slate-900 tracking-tight leading-tight">SGS Arsip</h1>
            <p className="text-[10px] text-slate-400 leading-tight">Document Management</p>
          </motion.div>
        )}
        {/* Mobile close */}
        <button onClick={closeMobile} className="ml-auto p-1.5 hover:bg-black/5 rounded-lg lg:hidden text-slate-400">
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3.5 space-y-1">
        {menuItems.map((item) => {
          const isActive = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobile}
              title={collapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group relative',
                isActive
                  ? 'bg-[#007aff]/10 text-[#007aff]'
                  : 'text-slate-500 hover:bg-black/[0.04] hover:text-slate-800'
              )}
            >
              <item.icon
                size={18}
                strokeWidth={isActive ? 2 : 1.7}
                className={cn('flex-shrink-0 transition-colors', isActive ? 'text-[#007aff]' : 'text-slate-400 group-hover:text-slate-600')}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="hidden lg:block p-3">
        <button
          onClick={toggle}
          className="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-[10px] text-xs text-slate-400 hover:bg-black/[0.04] hover:text-slate-600 transition-all"
        >
          {collapsed ? <PanelLeft size={16} /> : <><PanelLeftClose size={16} /><span>Collapse</span></>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block h-screen sticky top-0 flex-shrink-0 z-30 bg-white/80 backdrop-blur-xl border-r border-black/[0.06]">
        {sidebarContent}
      </aside>

      {/* Mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
              onClick={closeMobile}
            />
            <motion.aside
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed top-0 left-0 h-screen z-50 lg:hidden bg-white/95 backdrop-blur-xl border-r border-black/[0.06] shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
