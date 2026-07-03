import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import FileUploader from '../components/ui/FileUploader';
import api from '../api/axios';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function RetensiDisposal() {
  const [data, setData] = useState([]);

  const [disposalOpen, setDisposalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [step, setStep] = useState(0);
  const [baNumber, setBaNumber] = useState('');

  const fetchRetensi = async () => {
    try {

      const res = await api.get('/retensi');
      const mapped = res.data.data.map(r => ({
        id: r.id,
        noDokumen: r.no_dokumen,
        judulDokumen: r.judul_dokumen,
        klasifikasi: r.klasifikasi,
        masaRetensi: r.masa_retensi,
        tanggalMasuk: r.tanggal_masuk,
        tanggalExpired: r.tanggal_expired,
        status: r.status,
        sisaHari: r.sisa_hari
      }));
      setData(mapped);
    } catch (error) {
      toast.error('Gagal memuat data retensi: ' + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    fetchRetensi();
  }, []);

  const handleDisposalComplete = async () => {
    if (!selectedDoc) return;
    try {
      await api.put(`/retensi/${selectedDoc.id}`, { status: 'Disposed' });
      setDisposalOpen(false);
      toast.success('Disposal selesai!');
      fetchRetensi();
    } catch (error) {
      toast.error('Gagal memproses disposal: ' + (error.response?.data?.error || error.message));
    }
  };

  const aktif = data.filter(d => d.status === 'Aktif').length;
  const jatuhTempo = data.filter(d => d.status === 'Jatuh Tempo').length;
  const expired = data.filter(d => d.status === 'Expired').length;
  const openDisposal = (doc) => {
    setSelectedDoc(doc);
    setStep(0);
    setBaNumber(`BA-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 999)).padStart(3, '0')}`);
    setDisposalOpen(true);
  };
  const steps = ['Pengajuan', 'Review', 'Persetujuan', 'Eksekusi', 'Berita Acara'];

  const columns = [
    { accessorKey: 'noDokumen', header: 'No. Dokumen', cell: ({ getValue }) => <span className="font-mono text-[12px] font-semibold text-[#007aff]">{getValue()}</span> },
    { accessorKey: 'judulDokumen', header: 'Judul', cell: ({ getValue }) => <span className="font-medium max-w-[180px] truncate block">{getValue()}</span> },
    { accessorKey: 'klasifikasi', header: 'Klasifikasi' },
    { accessorKey: 'masaRetensi', header: 'Retensi' },
    { accessorKey: 'tanggalExpired', header: 'Expired', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'sisaHari', header: 'Sisa Hari', cell: ({ getValue }) => {
      const v = getValue();
      return <span className={`font-semibold ${v > 365 ? 'text-[#34c759]' : v > 0 ? 'text-[#ff9f0a]' : 'text-[#ff3b30]'}`}>{v > 0 ? v : 'Expired'}</span>;
    }},
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'actions', header: '', cell: ({ row }) => row.original.status !== 'Aktif' ? (
      <button onClick={() => openDisposal(row.original)} className="text-[12px] text-[#ff3b30] font-medium active:scale-97 active:opacity-85 transition-all duration-150">Disposal</button>
    ) : null },
  ];

  return (
    <div>
      <PageHeader title="Retensi & Disposal" description="Manajemen masa retensi dan proses disposal arsip" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Retensi Aktif', value: aktif, icon: CheckCircle, color: 'text-[#34c759] bg-[#34c759]/10' },
          { label: 'Jatuh Tempo', value: jatuhTempo, icon: AlertTriangle, color: 'text-[#ff9f0a] bg-[#ff9f0a]/10' },
          { label: 'Expired', value: expired, icon: XCircle, color: 'text-[#ff3b30] bg-[#ff3b30]/10' },
        ].map((item, i) => (
          <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}><item.icon size={18} strokeWidth={1.8} /></div>
            <div><p className="text-[12px] text-slate-400">{item.label}</p><p className="text-[22px] font-bold text-slate-900 tracking-tight">{item.value}</p></div>
          </motion.div>
        ))}
      </div>

      <DataTable data={data} columns={columns} searchPlaceholder="Cari arsip..." />

      <Modal isOpen={disposalOpen} onClose={() => setDisposalOpen(false)} title="Workflow Disposal" size="lg"
        footer={
          <div className="flex gap-2">
            {step > 0 && <button onClick={() => setStep(s => s - 1)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-black/5 text-[#1c1c1e] hover:bg-black/10">Kembali</button>}
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(s => s + 1)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Lanjut</button>
            ) : (
              <button onClick={handleDisposalComplete} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#34c759] text-white hover:bg-[#28a745]">Selesai</button>
            )}
          </div>
        }
      >
        {/* Stepper */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold transition-all
                  ${i <= step ? 'bg-[#007aff] text-white shadow-sm shadow-blue-500/20' : 'bg-black/[0.05] text-slate-400'}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={`text-[10px] mt-1.5 ${i <= step ? 'text-[#007aff] font-medium' : 'text-slate-400'}`}>{s}</span>
              </div>
              {i < steps.length - 1 && <div className={`flex-1 h-[2px] mx-2 rounded-full ${i < step ? 'bg-[#007aff]' : 'bg-black/[0.06]'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-black/[0.02] rounded-2xl p-5">
          {step === 0 && (
            <div className="space-y-3">
              <h4 className="text-[14px] font-semibold text-slate-800">Pengajuan Disposal</h4>
              <div className="text-[13px] space-y-1.5">
                <p><span className="text-slate-400 w-32 inline-block">Dokumen:</span> <span className="font-medium">{selectedDoc?.judulDokumen}</span></p>
                <p><span className="text-slate-400 w-32 inline-block">No. Dokumen:</span> {selectedDoc?.noDokumen}</p>
                <p><span className="text-slate-400 w-32 inline-block">Status:</span> <StatusBadge status={selectedDoc?.status} /></p>
              </div>
              <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Alasan Disposal</label><textarea className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" rows={2} placeholder="Masukkan alasan..." /></div>
            </div>
          )}
          {step === 1 && <div><h4 className="text-[14px] font-semibold text-slate-800 mb-2">Review Dokumen</h4><p className="text-[13px] text-slate-500">Dokumen sedang direview oleh tim arsip.</p></div>}
          {step === 2 && <div><h4 className="text-[14px] font-semibold text-slate-800 mb-2">Persetujuan</h4><div className="mt-3 p-3 bg-[#34c759]/10 rounded-xl text-[13px] text-[#28a745] font-medium">✓ Disetujui oleh Kepala Divisi Kearsipan</div></div>}
          {step === 3 && <div><h4 className="text-[14px] font-semibold text-slate-800 mb-3">Upload Bukti Disposal</h4><FileUploader maxFiles={3} maxSizeMB={10} /></div>}
          {step === 4 && <div><h4 className="text-[14px] font-semibold text-slate-800 mb-3">Berita Acara Digital</h4><div className="p-5 bg-white rounded-xl border border-black/[0.06] text-center"><p className="font-semibold text-[14px] text-slate-800">BERITA ACARA PEMUSNAHAN ARSIP</p><p className="text-[12px] text-slate-400 mt-1">No. {baNumber}</p></div></div>}
        </div>
      </Modal>
    </div>
  );
}
