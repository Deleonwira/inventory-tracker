import { useState, useEffect } from 'react';
import { Plus, CheckSquare, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import api from '../api/axios';
import { formatDate } from '../utils/helpers';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const checklistItems = [
  { id: 1, item: 'Pengecekan suhu ruangan (18-22°C)', checked: true },
  { id: 2, item: 'Pengecekan kelembaban (45-65% RH)', checked: true },
  { id: 3, item: 'Kondisi rak penyimpanan', checked: false },
  { id: 4, item: 'Kondisi ordner & box arsip', checked: false },
  { id: 5, item: 'Kebersihan ruang arsip', checked: true },
  { id: 6, item: 'Sistem pemadam kebakaran', checked: true },
  { id: 7, item: 'Pencahayaan ruangan', checked: true },
];

export default function PemeliharaanArsip() {
  const [data, setData] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [checks, setChecks] = useState(checklistItems);
  const { register, handleSubmit, reset } = useForm();

  const fetchPemeliharaan = async () => {
    try {

      const res = await api.get('/pemeliharaan');
      const mapped = res.data.data.map(m => ({
        id: m.id,
        kode: m.kode,
        lokasi: m.lokasi,
        jenisPemeliharaan: m.jenis_pemeliharaan,
        tanggalJadwal: m.tanggal_jadwal,
        tanggalSelesai: m.tanggal_selesai,
        status: m.status,
        petugas: m.petugas,
        catatan: m.catatan
      }));
      setData(mapped);
    } catch (error) {
      toast.error('Gagal memuat jadwal maintenance: ' + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    fetchPemeliharaan();
  }, []);

  const onSubmit = async (formData) => {
    try {
      const generatedKode = `MTN-${Date.now().toString().slice(-4)}`;
      const payload = {
        kode: generatedKode,
        lokasi: formData.lokasi,
        jenis_pemeliharaan: formData.jenisPemeliharaan,
        tanggal_jadwal: formData.tanggalJadwal,
        petugas: formData.petugas,
        catatan: formData.catatan,
        status: 'Terjadwal'
      };
      await api.post('/pemeliharaan', payload);
      toast.success('Jadwal maintenance berhasil ditambahkan!'); 
      setModalOpen(false); 
      reset();
      fetchPemeliharaan();
    } catch (error) {
      toast.error('Gagal menambahkan jadwal: ' + (error.response?.data?.error || error.message));
    }
  };
  
  const toggleCheck = (id) => setChecks(prev => prev.map(c => c.id === id ? { ...c, checked: !c.checked } : c));

  const columns = [
    { accessorKey: 'kode', header: 'Kode', cell: ({ getValue }) => <span className="font-mono text-[12px] font-semibold text-[#007aff]">{getValue()}</span> },
    { accessorKey: 'lokasi', header: 'Lokasi' },
    { accessorKey: 'jenisPemeliharaan', header: 'Jenis', cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> },
    { accessorKey: 'tanggalJadwal', header: 'Jadwal', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'tanggalSelesai', header: 'Selesai', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'petugas', header: 'Petugas' },
  ];

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  const scheduledDays = data.map(d => new Date(d.tanggalJadwal).getDate());

  return (
    <div>
      <PageHeader title="Pemeliharaan Arsip" description="Jadwal dan riwayat pemeliharaan ruang arsip">
        <button onClick={() => setChecklistOpen(true)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-black/5 text-[#1c1c1e] hover:bg-black/10">
          <CheckSquare size={15} strokeWidth={1.8} /> Checklist
        </button>
        <button onClick={() => { reset(); setModalOpen(true); }} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">
          <Plus size={15} /> Tambah Jadwal
        </button>
      </PageHeader>

      {/* Calendar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6 mb-8">
        <div className="flex items-center gap-2 mb-5">
          <Calendar size={15} strokeWidth={2} className="text-[#007aff]" />
          <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">
            {today.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
          </h3>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => (
            <div key={d} className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider py-2">{d}</div>
          ))}
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isToday = day === today.getDate();
            const hasSchedule = scheduledDays.includes(day);
            return (
              <div key={day} className={`py-2 text-[13px] rounded-xl relative cursor-pointer transition-all duration-150
                ${isToday ? 'bg-[#007aff] text-white font-semibold shadow-sm shadow-blue-500/20' : 'hover:bg-black/[0.04] text-slate-700'}
                ${hasSchedule && !isToday ? 'bg-[#ff9f0a]/10 text-[#cc7a00] font-medium' : ''}
              `}>
                {day}
                {hasSchedule && <div className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isToday ? 'bg-white' : 'bg-[#ff9f0a]'}`} />}
              </div>
            );
          })}
        </div>
      </motion.div>

      <DataTable data={data} columns={columns} searchPlaceholder="Cari maintenance..." />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Jadwal Maintenance" size="md"
        footer={<button onClick={handleSubmit(onSubmit)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Simpan</button>}
      >
        <form className="space-y-4">
          <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Lokasi *</label><input {...register('lokasi', { required: true })} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Rak / ruangan" /></div>
          <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Jenis Pemeliharaan</label>
            <select {...register('jenisPemeliharaan')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight"><option>Fumigasi</option><option>Pengecekan Suhu & Kelembaban</option><option>Pembersihan Ordner</option><option>Inspeksi Rutin</option></select></div>
          <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Tanggal *</label><input {...register('tanggalJadwal', { required: true })} type="date" className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" /></div>
          <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Petugas</label><input {...register('petugas')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Nama petugas" /></div>
          <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Catatan</label><textarea {...register('catatan')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" rows={2} /></div>
        </form>
      </Modal>

      <Modal isOpen={checklistOpen} onClose={() => setChecklistOpen(false)} title="Checklist Inspeksi" size="md"
        footer={<button onClick={() => { setChecklistOpen(false); toast.success('Checklist disimpan!'); }} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Simpan</button>}
      >
        <div className="space-y-1">
          {checks.map(c => (
            <label key={c.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-black/[0.02] cursor-pointer transition-colors">
              <input type="checkbox" checked={c.checked} onChange={() => toggleCheck(c.id)}
                className="w-[18px] h-[18px] text-[#007aff] bg-black/[0.03] border-black/10 rounded-md focus:ring-[#007aff] focus:ring-offset-0" />
              <span className={`text-[13px] ${c.checked ? 'text-slate-800' : 'text-slate-500'}`}>{c.item}</span>
            </label>
          ))}
          <div className="pt-3 border-t border-black/[0.04] mt-2">
            <p className="text-[12px] text-slate-400">{checks.filter(c => c.checked).length}/{checks.length} selesai</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
