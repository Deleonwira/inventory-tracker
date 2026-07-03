import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
  FileText, FolderOpen, BookOpen, ScanLine, AlertTriangle, Clock,
  Plus, Upload, Search, ArrowRight, TrendingUp, HardDrive,
} from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import { StatusBadge } from '../components/ui/Badge';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const COLORS = ['#007aff', '#5856d6', '#34c759', '#ff9f0a', '#ff3b30', '#5ac8fa', '#af52de', '#ff2d55'];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsRes, chartsRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/charts')
        ]);
        setStats(statsRes.data.data);
        setChartData(chartsRes.data.data);
        setActivities(chartsRes.data.data.aktivitasTerbaru || []);
        setNotifications(chartsRes.data.data.notifikasi || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const quickActions = [
    { label: 'Terima Dokumen', icon: Plus, path: '/penerimaan' },
    { label: 'Upload Digital', icon: Upload, path: '/alih-media' },
    { label: 'Cari Arsip', icon: Search, path: '/klasifikasi' },
    { label: 'Peminjaman', icon: BookOpen, path: '/peminjaman' },
  ];

  const overdueNotifs = notifications.filter(n => n.tipe === 'warning' || n.tipe === 'danger' || !n.dibaca);

  if (loading || !stats || !chartData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007aff]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
          Selamat Datang, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-[14px] text-slate-400 mt-0.5">Ringkasan aktivitas arsip hari ini.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Dokumen" value={stats.totalDokumen.toLocaleString()} subtitle={`+${stats.dokumenBulanIni} bulan ini`} icon={FileText} color="blue" trend="up" trendValue="+12%" />
        <StatCard title="Arsip Aktif" value={stats.arsipAktif.toLocaleString()} subtitle={`${stats.arsipInaktif} inaktif`} icon={FolderOpen} color="green" />
        <StatCard title="Peminjaman Aktif" value={stats.peminjamanAktif} subtitle={`${stats.terlambat} terlambat`} icon={BookOpen} color="orange" />
        <StatCard title="Digitalisasi" value={stats.totalDigitalisasi > 0 || stats.totalDokumen > 0 ? `${Math.round(stats.totalDigitalisasi / (stats.totalDokumen || 1) * 100)}%` : '0%'} subtitle={`${stats.belumDigitalisasi} belum`} icon={ScanLine} color="purple" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map((qa, i) => (
          <motion.button
            key={qa.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => navigate(qa.path)}
            className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3 p-4 transition-all duration-300 active:scale-97 active:opacity-85 group"
          >
            <div className="w-9 h-9 bg-[#007aff]/10 rounded-xl flex items-center justify-center group-hover:bg-[#007aff] transition-colors duration-200">
              <qa.icon size={17} strokeWidth={1.8} className="text-[#007aff] group-hover:text-white transition-colors" />
            </div>
            <span className="text-[13px] font-medium text-slate-700">{qa.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Arsip Masuk & Keluar</h3>
              <p className="text-[12px] text-slate-400 mt-0.5">6 bulan terakhir</p>
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-[#34c759] font-medium">
              <TrendingUp size={14} strokeWidth={2} /> +12%
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData.arsipPerBulan} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" vertical={false} />
              <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: '#aeaeb2' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#aeaeb2' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: 13 }}
                cursor={{ fill: 'rgba(0,0,0,0.02)', radius: 8 }}
              />
              <Bar dataKey="masuk" name="Masuk" fill="#007aff" radius={[6, 6, 6, 6]} />
              <Bar dataKey="keluar" name="Keluar" fill="#007aff" opacity={0.25} radius={[6, 6, 6, 6]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6"
        >
          <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight mb-1">Kategori Arsip</h3>
          <p className="text-[12px] text-slate-400 mb-4">Distribusi dokumen</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={chartData.arsipPerKategori} cx="50%" cy="50%" innerRadius={52} outerRadius={78} dataKey="jumlah" nameKey="nama" paddingAngle={3} strokeWidth={0}>
                {chartData.arsipPerKategori.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3">
            {chartData.arsipPerKategori.slice(0, 6).map((c, i) => (
              <div key={c.nama} className="flex items-center gap-2 text-[12px] text-slate-600">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                <span className="truncate">{c.nama}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Activity + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Aktivitas Terbaru</h3>
            <button onClick={() => navigate('/audit-trail')} className="text-[12px] text-[#007aff] hover:text-[#0066d6] font-medium flex items-center gap-1 active:scale-97 active:opacity-85 transition-all duration-150">
              Lihat Semua <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-1">
            {activities.map(a => {
              const iconMap = { create: Plus, borrow: BookOpen, upload: Upload, update: FileText, delete: AlertTriangle };
              const colorMap = { create: 'bg-[#34c759]/10 text-[#34c759]', borrow: 'bg-[#ff9f0a]/10 text-[#ff9f0a]', upload: 'bg-[#007aff]/10 text-[#007aff]', update: 'bg-[#5856d6]/10 text-[#5856d6]', delete: 'bg-[#ff3b30]/10 text-[#ff3b30]' };
              const Icon = iconMap[a.tipe] || FileText;
              return (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-black/[0.015] transition-colors cursor-pointer">
                  <div className={`w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0 ${colorMap[a.tipe]}`}>
                    <Icon size={14} strokeWidth={2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-slate-700">{a.aksi}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{a.user} · {new Date(a.waktu).toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Column */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="space-y-5">
          {/* Alerts */}
          <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5">
            <h3 className="text-[13px] font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <AlertTriangle size={14} strokeWidth={2} className="text-[#ff9f0a]" /> Peringatan
            </h3>
            <div className="space-y-2.5">
              {overdueNotifs.slice(0, 5).map(n => (
                <div key={n.id} className="p-3 bg-[#ff9f0a]/[0.06] rounded-xl">
                  <p className="text-[12px] font-semibold text-slate-800">{n.judul}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{n.pesan}</p>
                </div>
              ))}
              {overdueNotifs.length === 0 && (
                <p className="text-[12px] text-slate-400 text-center py-2">Tidak ada peringatan baru.</p>
              )}
            </div>
          </div>

          {/* Storage */}
          <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5">
            <h3 className="text-[13px] font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <HardDrive size={14} strokeWidth={2} className="text-slate-500" /> Penyimpanan
            </h3>
            <div className="flex justify-between text-[12px] text-slate-500 mb-2">
              <span>{stats.storageUsed}% terpakai</span>
              <span>{(stats.storageUsed).toFixed(1)} GB / 100 GB</span>
            </div>
            <div className="w-full h-[6px] bg-black/[0.05] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }} animate={{ width: `${stats.storageUsed}%` }}
                transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
                className="h-full bg-gradient-to-r from-[#007aff] to-[#5ac8fa] rounded-full"
              />
            </div>
          </div>

          {/* Today Status */}
          <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5">
            <h3 className="text-[13px] font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <Clock size={14} strokeWidth={2} className="text-slate-500" /> Status Hari Ini
            </h3>
            <div className="space-y-2.5">
              {[
                { label: 'Jadwal Maintenance', val: stats.jadwalMaintenance > 0 ? <StatusBadge status="Terjadwal" /> : <span className="text-[12px] text-slate-400">Tidak ada</span> },
                { label: 'Arsip Jatuh Tempo', val: <span className="text-[12px] font-semibold text-[#ff9f0a]">{stats.arsipJatuhTempo}</span> },
                { label: 'Peminjaman Terlambat', val: <span className="text-[12px] font-semibold text-[#ff3b30]">{stats.terlambat}</span> },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-[13px] text-slate-600">{item.label}</span>
                  {item.val}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
