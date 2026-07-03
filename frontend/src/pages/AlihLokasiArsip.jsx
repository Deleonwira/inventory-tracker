import { useState, useEffect } from 'react';
import { MapPin, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import api from '../api/axios';
import { formatDate } from '../utils/helpers';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function AlihLokasiArsip() {
  const [data, setData] = useState([]);
  const [lokasi, setLokasi] = useState([]);
  const [dokumen, setDokumen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const { register, handleSubmit, reset } = useForm();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [historyRes, lokasiRes, dokumenRes] = await Promise.all([
        api.get('/alih-lokasi'),
        api.get('/pengaturan/lokasi'),
        api.get('/dokumen')
      ]);
      
      const mappedHistory = historyRes.data.data.map(h => ({
        id: h.id,
        noAlihLokasi: h.no_alih_lokasi,
        noDokumen: h.no_dokumen,
        judulDokumen: h.judul_dokumen,
        lokasiAsal: h.lokasi_asal,
        lokasiTujuan: h.lokasi_tujuan,
        tanggal: h.tanggal,
        alasan: h.alasan,
        petugas: h.petugas,
        status: h.status
      }));
      setData(mappedHistory);
      setLokasi(lokasiRes.data.data);
      
      const mappedDokumen = dokumenRes.data.data.map(d => ({
        id: d.id,
        noDokumen: d.no_dokumen,
        judul: d.judul,
        lokasi: d.lokasi
      }));
      setDokumen(mappedDokumen);
    } catch (error) {
      toast.error('Gagal memuat data: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleDoc = (id) => setSelectedDocs(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);

  const onSubmit = async (formData) => {
    if (selectedDocs.length === 0) return;
    try {
      // Process one by one or create alih_lokasi records
      for (const docId of selectedDocs) {
        const doc = dokumen.find(d => d.id === docId);
        if (!doc) continue;

        const payload = {
          no_alih_lokasi: `ALK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          no_dokumen: doc.noDokumen,
          judul_dokumen: doc.judul,
          lokasi_asal: doc.lokasi || 'Tidak Diketahui',
          lokasi_tujuan: formData.lokasiTujuan,
          alasan: formData.alasan,
          status: 'Selesai'
        };
        await api.post('/alih-lokasi', payload);
      }
      toast.success(`${selectedDocs.length} arsip berhasil dipindahkan!`);
      setModalOpen(false); 
      reset(); 
      setSelectedDocs([]);
      fetchData();
    } catch (error) {
      toast.error('Gagal memindahkan arsip: ' + (error.response?.data?.error || error.message));
    }
  };

  const columns = [
    { accessorKey: 'noAlihLokasi', header: 'No. Alih Lokasi', cell: ({ getValue }) => <span className="font-mono text-[12px] font-semibold text-[#007aff]">{getValue()}</span> },
    { accessorKey: 'judulDokumen', header: 'Dokumen', cell: ({ getValue }) => <span className="font-medium max-w-[180px] truncate block">{getValue()}</span> },
    { accessorKey: 'lokasiAsal', header: 'Asal' },
    { id: 'arrow', header: '', cell: () => <ArrowRight size={13} className="text-slate-300" /> },
    { accessorKey: 'lokasiTujuan', header: 'Tujuan' },
    { accessorKey: 'tanggal', header: 'Tanggal', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'petugas', header: 'Petugas' },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007aff]" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Alih Lokasi Arsip" description="Tracking perpindahan lokasi penyimpanan arsip">
        <button onClick={() => { reset(); setSelectedDocs([]); setModalOpen(true); }} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">
          <MapPin size={15} strokeWidth={1.8} /> Pindahkan Arsip
        </button>
      </PageHeader>

      {/* Location Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {lokasi.map((loc, i) => {
          const pct = Math.round(loc.terisi / loc.kapasitas * 100);
          const barColor = pct > 80 ? 'bg-[#ff3b30]' : pct > 50 ? 'bg-[#ff9f0a]' : 'bg-[#34c759]';
          return (
            <motion.div key={loc.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-[#007aff] bg-[#007aff]/10 px-2 py-0.5 rounded-md">{loc.kode}</span>
                <span className="text-[10px] text-slate-400">{loc.ruangan}</span>
              </div>
              <p className="text-[13px] font-semibold text-slate-800">{loc.nama}</p>
              <div className="mt-3">
                <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                  <span>{loc.terisi}/{loc.kapasitas}</span><span>{pct}%</span>
                </div>
                <div className="w-full h-[5px] bg-black/[0.05] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Flow Visualization */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6 mb-8">
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight mb-4">Perpindahan Terbaru</h3>
        <div className="space-y-3">
          {data.slice(0, 3).map(item => (
            <div key={item.id} className="flex items-center gap-3 p-3.5 bg-black/[0.02] rounded-xl">
              <div className="flex-1 text-right">
                <p className="text-[13px] font-medium text-slate-700">{item.lokasiAsal}</p>
                <p className="text-[10px] text-slate-400">Asal</p>
              </div>
              <div className="flex items-center gap-2 px-2">
                <div className="w-6 h-[1.5px] bg-slate-200 rounded-full" />
                <motion.div animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}>
                  <ArrowRight size={15} className="text-[#007aff]" />
                </motion.div>
                <div className="w-6 h-[1.5px] bg-slate-200 rounded-full" />
              </div>
              <div className="flex-1">
                <p className="text-[13px] font-medium text-slate-700">{item.lokasiTujuan}</p>
                <p className="text-[10px] text-slate-400">Tujuan</p>
              </div>
              <CheckCircle size={15} strokeWidth={2} className="text-[#34c759] flex-shrink-0" />
            </div>
          ))}
        </div>
      </motion.div>

      <DataTable data={data} columns={columns} searchPlaceholder="Cari riwayat..." />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Alih Lokasi Arsip" size="lg"
        footer={<button onClick={handleSubmit(onSubmit)} disabled={selectedDocs.length === 0}
          className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20 disabled:opacity-40">Pindahkan ({selectedDocs.length})</button>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Lokasi Tujuan *</label>
              <select {...register('lokasiTujuan', { required: true })} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight">
                <option value="">Pilih lokasi...</option>
                {lokasi.map(l => <option key={l.id} value={l.kode}>{l.nama} — {l.ruangan}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Alasan</label>
              <input {...register('alasan')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Alasan pemindahan" />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-2">Pilih Arsip</label>
            <div className="border border-black/[0.06] rounded-2xl max-h-52 overflow-y-auto">
              {dokumen.map(doc => (
                <label key={doc.id} className="flex items-center gap-3 px-4 py-3 hover:bg-black/[0.02] cursor-pointer border-b border-black/[0.03] last:border-0 transition-colors">
                  <input type="checkbox" checked={selectedDocs.includes(doc.id)} onChange={() => toggleDoc(doc.id)}
                    className="w-[18px] h-[18px] text-[#007aff] bg-black/[0.03] border-black/10 rounded-md" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-slate-700 truncate">{doc.judul}</p>
                    <p className="text-[11px] text-slate-400">{doc.noDokumen} · {doc.lokasi}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
