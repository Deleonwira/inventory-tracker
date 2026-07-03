import { useState, useEffect } from 'react';
import { HardDrive, CheckCircle, Clock } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/Badge';
import FileUploader from '../components/ui/FileUploader';
import Modal from '../components/ui/Modal';
import api from '../api/axios';
import { formatDate } from '../utils/helpers';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function AlihMediaDigital() {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedNoDokumen, setSelectedNoDokumen] = useState('');

  const fetchAlihMedia = async () => {
    try {

      const [mediaRes, statsRes] = await Promise.all([
        api.get('/alih-media'),
        api.get('/dashboard/stats')
      ]);
      const mapped = mediaRes.data.data.map(m => ({
        id: m.id,
        noDokumen: m.no_dokumen,
        judulDokumen: m.judul_dokumen,
        namaFile: m.nama_file,
        ukuranFile: m.ukuran_file,
        tipeFile: m.tipe_file,
        tanggalUpload: m.tanggal_upload,
        status: m.status,
        petugas: m.petugas
      }));
      setData(mapped);
      setStats(statsRes.data.data);
    } catch (error) {
      toast.error('Gagal memuat data alih media: ' + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    fetchAlihMedia();
  }, []);

  const handleUploadSubmit = async () => {
    if (!selectedNoDokumen) {
      toast.error('Silakan pilih dokumen terlebih dahulu');
      return;
    }
    try {
      // Simulate file info uploaded
      const targetDoc = data.find(d => d.noDokumen === selectedNoDokumen);
      if (!targetDoc) return;

      const payload = {
        nama_file: 'scanned_' + targetDoc.noDokumen.toLowerCase() + '.pdf',
        ukuran_file: '1.8 MB',
        tipe_file: 'PDF',
        tanggal_upload: new Date().toISOString().split('T')[0],
        status: 'Selesai'
      };

      await api.put(`/alih-media/${targetDoc.id}`, payload);
      setUploadOpen(false);
      setSelectedNoDokumen('');
      toast.success('File berhasil diupload!');
      fetchAlihMedia();
    } catch (error) {
      toast.error('Gagal mengupload file: ' + (error.response?.data?.error || error.message));
    }
  };

  const done = data.filter(d => d.status === 'Selesai').length;
  const totalDigitalisasi = stats?.totalDigitalisasi || done;
  const belumDigitalisasi = stats?.belumDigitalisasi || data.filter(d => d.status === 'Belum').length;
  const storageUsed = stats?.storageUsed || 0;

  const columns = [
    { accessorKey: 'noDokumen', header: 'No. Dokumen', cell: ({ getValue }) => <span className="font-mono text-[12px] font-semibold text-[#007aff]">{getValue()}</span> },
    { accessorKey: 'judulDokumen', header: 'Judul', cell: ({ getValue }) => <span className="font-medium max-w-[200px] truncate block">{getValue()}</span> },
    { accessorKey: 'namaFile', header: 'File', cell: ({ getValue }) => getValue() || <span className="text-slate-400 italic text-[12px]">Belum diupload</span> },
    { accessorKey: 'ukuranFile', header: 'Ukuran', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'tipeFile', header: 'Tipe' },
    { accessorKey: 'tanggalUpload', header: 'Tgl Upload', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'petugas', header: 'Petugas', cell: ({ getValue }) => getValue() || '-' },
  ];

  return (
    <div>
      <PageHeader title="Alih Media Digital" description="Digitalisasi dokumen fisik ke format digital">
        <button onClick={() => setUploadOpen(true)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">
          <HardDrive size={15} strokeWidth={1.8} /> Upload File
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Digitalisasi', value: totalDigitalisasi, icon: HardDrive, color: 'text-[#007aff] bg-[#007aff]/10' },
          { label: 'Selesai', value: done, icon: CheckCircle, color: 'text-[#34c759] bg-[#34c759]/10' },
          { label: 'Belum Digitalisasi', value: belumDigitalisasi, icon: Clock, color: 'text-[#ff9f0a] bg-[#ff9f0a]/10' },
        ].map((item, i) => (
          <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}><item.icon size={18} strokeWidth={1.8} /></div>
            <div><p className="text-[12px] text-slate-400">{item.label}</p><p className="text-[22px] font-bold text-slate-900 tracking-tight">{item.value}</p></div>
          </motion.div>
        ))}
      </div>

      {/* Storage */}
      <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5 mb-8">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13px] font-semibold text-slate-700">Kapasitas Penyimpanan</span>
          <span className="text-[12px] text-slate-400">{storageUsed}% terpakai</span>
        </div>
        <div className="w-full h-[6px] bg-black/[0.05] rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${storageUsed}%` }} transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
            className="h-full bg-gradient-to-r from-[#007aff] to-[#5ac8fa] rounded-full" />
        </div>
        <p className="text-[11px] text-slate-400 mt-1.5">{storageUsed.toFixed(1)} GB dari 100 GB terpakai</p>
      </div>

      <DataTable data={data} columns={columns} searchPlaceholder="Cari file..." />

      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload File Digital" size="lg"
        footer={<button onClick={handleUploadSubmit} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Upload</button>}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Dokumen Terkait</label>
            <select value={selectedNoDokumen} onChange={(e) => setSelectedNoDokumen(e.target.value)} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight">
              <option value="">Pilih dokumen...</option>
              {data.filter(d => d.status === 'Belum').map(d => <option key={d.id} value={d.noDokumen}>{d.noDokumen} - {d.judulDokumen}</option>)}
            </select>
          </div>
          <FileUploader maxFiles={5} maxSizeMB={25} />
        </div>
      </Modal>
    </div>
  );
}
