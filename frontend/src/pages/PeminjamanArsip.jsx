import { useState, useEffect } from 'react';
import { Plus, AlertTriangle, CheckCircle, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import api from '../api/axios';
import { formatDate } from '../utils/helpers';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function PeminjamanArsip() {
  const [data, setData] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const fetchPeminjaman = async () => {
    try {

      const res = await api.get('/peminjaman');
      const mapped = res.data.data.map(p => ({
        id: p.id,
        noPeminjaman: p.no_peminjaman,
        noDokumen: p.no_dokumen,
        judulDokumen: p.judul_dokumen,
        peminjam: p.peminjam,
        divisi: p.divisi,
        tanggalPinjam: p.tanggal_pinjam,
        tanggalKembali: p.tanggal_kembali,
        status: p.status,
        tujuan: p.tujuan
      }));
      setData(mapped);
    } catch (error) {
      toast.error('Gagal memuat data peminjaman: ' + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    fetchPeminjaman();
  }, []);

  const active = data.filter(d => d.status === 'Dipinjam').length;
  const overdue = data.filter(d => d.status === 'Terlambat').length;
  const returned = data.filter(d => d.status === 'Dikembalikan').length;

  const onSubmit = async (formData) => {
    try {
      const payload = {
        judul_dokumen: formData.judulDokumen,
        no_dokumen: formData.noDokumen,
        peminjam: formData.peminjam,
        divisi: formData.divisi,
        tanggal_kembali: formData.tanggalKembali,
        tujuan: formData.tujuan
      };
      await api.post('/peminjaman', payload);
      setModalOpen(false); 
      reset();
      toast.success('Peminjaman berhasil dicatat!');
      fetchPeminjaman();
    } catch (error) {
      toast.error('Gagal mencatat peminjaman: ' + (error.response?.data?.error || error.message));
    }
  };

  const columns = [
    { accessorKey: 'noPeminjaman', header: 'No. Peminjaman', cell: ({ getValue }) => <span className="font-mono text-[12px] font-semibold text-[#007aff]">{getValue()}</span> },
    { accessorKey: 'judulDokumen', header: 'Dokumen', cell: ({ getValue }) => <span className="font-medium max-w-[180px] truncate block">{getValue()}</span> },
    { accessorKey: 'peminjam', header: 'Peminjam', cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> },
    { accessorKey: 'divisi', header: 'Divisi' },
    { accessorKey: 'tanggalPinjam', header: 'Tgl Pinjam', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'tanggalKembali', header: 'Tgl Kembali', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'actions', header: '', cell: ({ row }) => (
      <button onClick={() => { setSelectedLoan(row.original); setTimelineOpen(true); }} className="text-[12px] text-[#007aff] hover:text-[#0066d6] font-medium active:scale-97 active:opacity-85 transition-all duration-150">Timeline</button>
    )},
  ];

  return (
    <div>
      <PageHeader title="Peminjaman Arsip" description="Pencatatan dan tracking peminjaman dokumen arsip">
        <button onClick={() => { reset(); setModalOpen(true); }} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">
          <Plus size={15} /> Catat Peminjaman
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Sedang Dipinjam', value: active, icon: BookOpen, color: 'text-[#ff9f0a] bg-[#ff9f0a]/10' },
          { label: 'Terlambat', value: overdue, icon: AlertTriangle, color: 'text-[#ff3b30] bg-[#ff3b30]/10' },
          { label: 'Dikembalikan', value: returned, icon: CheckCircle, color: 'text-[#34c759] bg-[#34c759]/10' },
        ].map((item, i) => (
          <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}><item.icon size={18} strokeWidth={1.8} /></div>
            <div><p className="text-[12px] text-slate-400">{item.label}</p><p className="text-[22px] font-bold text-slate-900 tracking-tight">{item.value}</p></div>
          </motion.div>
        ))}
      </div>

      {overdue > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 bg-[#ff3b30]/[0.04] p-4 mb-6 flex items-start gap-3">
          <AlertTriangle size={16} strokeWidth={2} className="text-[#ff3b30] mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-[13px] font-semibold text-slate-800">Peringatan Keterlambatan</p>
            <p className="text-[12px] text-slate-500 mt-0.5">{overdue} peminjaman melewati batas waktu pengembalian.</p>
          </div>
        </motion.div>
      )}

      <DataTable data={data} columns={columns} searchPlaceholder="Cari peminjaman..." />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Form Peminjaman Arsip" size="md"
        footer={<button onClick={handleSubmit(onSubmit)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Simpan</button>}
      >
        <form className="space-y-4">
          {[
            { name: 'judulDokumen', label: 'Dokumen *', placeholder: 'Judul dokumen', required: true },
            { name: 'noDokumen', label: 'No. Dokumen', placeholder: 'DOC-XXXX-XXXX' },
            { name: 'peminjam', label: 'Peminjam *', placeholder: 'Nama peminjam', required: true },
            { name: 'divisi', label: 'Divisi', placeholder: 'Divisi peminjam' },
          ].map(f => (
            <div key={f.name}>
              <label className="block text-[13px] font-medium text-slate-600 mb-1.5">{f.label}</label>
              <input {...register(f.name, f.required ? { required: true } : {})} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder={f.placeholder} />
            </div>
          ))}
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Tanggal Kembali *</label>
            <input {...register('tanggalKembali', { required: true })} type="date" className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Tujuan</label>
            <textarea {...register('tujuan')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" rows={2} placeholder="Tujuan peminjaman" />
          </div>
        </form>
      </Modal>

      <Modal isOpen={timelineOpen} onClose={() => setTimelineOpen(false)} title={`Timeline: ${selectedLoan?.noPeminjaman}`} size="md">
        {selectedLoan && (
          <div className="relative pl-7 space-y-7">
            <div className="absolute left-[9px] top-3 bottom-3 w-[2px] bg-black/[0.06] rounded-full" />
            {[
              { step: 'Permintaan Peminjaman', date: selectedLoan.tanggalPinjam, status: 'done', detail: `Oleh: ${selectedLoan.peminjam} (${selectedLoan.divisi})` },
              { step: 'Verifikasi & Persetujuan', date: selectedLoan.tanggalPinjam, status: 'done', detail: 'Disetujui oleh admin arsip' },
              { step: 'Dokumen Diserahkan', date: selectedLoan.tanggalPinjam, status: 'done', detail: `Dokumen: ${selectedLoan.judulDokumen}` },
              { step: 'Batas Pengembalian', date: selectedLoan.tanggalKembali, status: selectedLoan.status === 'Dikembalikan' ? 'done' : selectedLoan.status === 'Terlambat' ? 'overdue' : 'pending', detail: selectedLoan.status === 'Terlambat' ? 'TERLAMBAT — Belum dikembalikan' : '' },
            ].map((item, i) => (
              <div key={i} className="relative flex gap-3">
                <div className={`absolute -left-[18px] w-[20px] h-[20px] rounded-full border-[2.5px] bg-white flex items-center justify-center ${
                  item.status === 'done' ? 'border-[#34c759]' : item.status === 'overdue' ? 'border-[#ff3b30]' : 'border-slate-300'
                }`}>
                  {item.status === 'done' && <div className="w-2 h-2 bg-[#34c759] rounded-full" />}
                  {item.status === 'overdue' && <div className="w-2 h-2 bg-[#ff3b30] rounded-full" />}
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-slate-800">{item.step}</p>
                  <p className="text-[12px] text-slate-400">{formatDate(item.date)}</p>
                  {item.detail && <p className={`text-[12px] mt-0.5 ${item.status === 'overdue' ? 'text-[#ff3b30] font-semibold' : 'text-slate-400'}`}>{item.detail}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
