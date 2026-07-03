import { useState, useEffect } from 'react';
import { Download, FileText, BarChart3, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RPie, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import api from '../api/axios';
import toast from 'react-hot-toast';

const COLORS = ['#007aff', '#5856d6', '#34c759', '#ff9f0a', '#ff3b30', '#5ac8fa', '#af52de', '#ff2d55'];

export default function Laporan() {
  const [period, setPeriod] = useState('bulanan');
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLaporanData = async () => {
      try {
        setLoading(true);
        const [statsRes, chartsRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/charts')
        ]);
        setStats(statsRes.data.data);
        setChartData(chartsRes.data.data);
      } catch (error) {
        console.error('Error fetching reports data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLaporanData();
  }, []);

  const reports = [
    { title: 'Laporan Arsip Masuk', desc: 'Rekapitulasi dokumen masuk per periode', type: 'PDF' },
    { title: 'Laporan Peminjaman', desc: 'Rekap peminjaman dan pengembalian', type: 'Excel' },
    { title: 'Laporan Digitalisasi', desc: 'Progress alih media digital', type: 'PDF' },
    { title: 'Laporan Retensi', desc: 'Status retensi dan disposal arsip', type: 'Excel' },
  ];

  if (loading || !stats || !chartData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007aff]" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Laporan" description="Statistik visual dan export laporan arsip">
        <select value={period} onChange={e => setPeriod(e.target.value)} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight w-auto py-1.5 px-3 text-[13px]">
          <option value="bulanan">Bulanan</option>
          <option value="triwulan">Triwulan</option>
          <option value="tahunan">Tahunan</option>
        </select>
      </PageHeader>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Dokumen', value: stats.totalDokumen, color: 'text-[#007aff]' },
          { label: 'Arsip Aktif', value: stats.arsipAktif, color: 'text-[#34c759]' },
          { label: 'Terdigitalisasi', value: stats.totalDigitalisasi, color: 'text-[#5856d6]' },
          { label: 'Total Peminjaman', value: stats.totalPeminjaman, color: 'text-[#ff9f0a]' },
        ].map((item, i) => (
          <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5 text-center">
            <p className={`text-[28px] font-bold tracking-tight ${item.color}`}>{item.value.toLocaleString()}</p>
            <p className="text-[12px] text-slate-400 mt-1">{item.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 size={15} strokeWidth={2} className="text-[#007aff]" />
            <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Arsip Masuk vs Keluar</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData.arsipPerBulan}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" vertical={false} />
              <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: '#aeaeb2' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#aeaeb2' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: 13 }} />
              <Bar dataKey="masuk" name="Masuk" fill="#007aff" radius={[6, 6, 6, 6]} />
              <Bar dataKey="keluar" name="Keluar" fill="#007aff" opacity={0.25} radius={[6, 6, 6, 6]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6">
          <div className="flex items-center gap-2 mb-5">
            <PieChart size={15} strokeWidth={2} className="text-[#5856d6]" />
            <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Distribusi Kategori</h3>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <RPie>
              <Pie data={chartData.arsipPerKategori} cx="50%" cy="50%" innerRadius={48} outerRadius={82} dataKey="jumlah" nameKey="nama" paddingAngle={3} strokeWidth={0}>
                {chartData.arsipPerKategori.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', fontSize: 12 }} />
            </RPie>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {chartData.arsipPerKategori.map((c, i) => (
              <div key={c.nama} className="flex items-center gap-2 text-[11px] text-slate-500">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                <span className="truncate">{c.nama} ({c.jumlah})</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Downloads */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6">
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight mb-5">Download Laporan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {reports.map(r => (
            <div key={r.title} className="flex items-center justify-between p-4 bg-black/[0.02] rounded-xl hover:bg-black/[0.04] transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#007aff]/10 rounded-xl flex items-center justify-center">
                  <FileText size={17} strokeWidth={1.8} className="text-[#007aff]" />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-slate-800">{r.title}</p>
                  <p className="text-[11px] text-slate-400">{r.desc}</p>
                </div>
              </div>
              <button onClick={() => toast.success(`${r.title} (${r.type}) berhasil diunduh!`)}
                className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 text-[12px] py-1.5 px-3 bg-[#007aff]/10 text-[#007aff] hover:bg-[#007aff]/20 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                <Download size={13} /> {r.type}
              </button>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
