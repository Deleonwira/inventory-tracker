import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Download, Eye, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import Modal, { ConfirmDialog } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import Badge from '../components/ui/Badge';
import api from '../api/axios';
import { generateDocNumber, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function PenerimaanDokumen() {
  const [data, setData] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [dropdownId, setDropdownId] = useState(null);

  const { register, handleSubmit, reset, formState: { errors }, watch } = useForm({
    defaultValues: { noDokumen: generateDocNumber('DOC') }
  });

  const watchAll = watch();

  const fetchDokumen = async () => {
    try {

      const res = await api.get('/dokumen');
      // Map API fields (snake_case) to frontend fields (camelCase)
      const mapped = res.data.data.map(d => ({
        id: d.id,
        noDokumen: d.no_dokumen,
        judul: d.judul,
        pengirim: d.pengirim,
        tanggalTerima: d.tanggal_terima,
        kategori: d.kategori,
        klasifikasi: d.klasifikasi,
        tingkatKerahasiaan: d.tingkat_kerahasiaan,
        status: d.status,
        lokasi: d.lokasi,
        ordner: d.ordner,
        keterangan: d.keterangan,
        petugas: d.petugas
      }));
      setData(mapped);
    } catch (error) {
      toast.error('Gagal memuat dokumen: ' + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    fetchDokumen();
  }, []);

  const openCreate = () => { reset({ noDokumen: generateDocNumber('DOC') }); setModalOpen(true); };

  const onSubmit = async (formData) => {
    try {
      // Map frontend camelCase fields to backend snake_case fields
      const payload = {
        no_dokumen: formData.noDokumen,
        judul: formData.judul,
        pengirim: formData.pengirim,
        kategori: formData.kategori,
        klasifikasi: formData.klasifikasi,
        tingkat_kerahasiaan: formData.tingkatKerahasiaan,
        lokasi: formData.lokasi,
        ordner: formData.ordner,
        keterangan: formData.keterangan
      };
      await api.post('/dokumen', payload);
      setModalOpen(false);
      reset();
      toast.success('Dokumen berhasil ditambahkan!');
      fetchDokumen();
    } catch (error) {
      toast.error('Gagal menambahkan dokumen: ' + (error.response?.data?.error || error.message));
    }
  };

  const handlePreview = () => { setPreviewData(watchAll); setPreviewOpen(true); };
  const handleDelete = (doc) => { setSelected(doc); setDeleteOpen(true); setDropdownId(null); };
  const confirmDelete = async () => {
    try {
      await api.delete(`/dokumen/${selected.id}`);
      toast.success('Dokumen berhasil dihapus');
      setSelected(null);
      fetchDokumen();
    } catch (error) {
      toast.error('Gagal menghapus dokumen: ' + (error.response?.data?.error || error.message));
    }
  };

  const kerahasiaanStyle = {
    'Biasa': 'bg-black/[0.05] text-slate-600',
    'Terbatas': 'bg-[#007aff]/10 text-[#007aff]',
    'Rahasia': 'bg-[#ff9f0a]/10 text-[#cc7a00]',
    'Sangat Rahasia': 'bg-[#ff3b30]/10 text-[#d63027]',
  };

  const columns = [
    { accessorKey: 'noDokumen', header: 'No. Dokumen', cell: ({ getValue }) => <span className="font-mono text-[12px] font-semibold text-[#007aff]">{getValue()}</span> },
    { accessorKey: 'judul', header: 'Judul Dokumen', cell: ({ getValue }) => <span className="font-medium max-w-[200px] truncate block">{getValue()}</span> },
    { accessorKey: 'pengirim', header: 'Pengirim' },
    { accessorKey: 'tanggalTerima', header: 'Tgl Terima', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'kategori', header: 'Kategori', cell: ({ getValue }) => <Badge variant="primary">{getValue()}</Badge> },
    { accessorKey: 'tingkatKerahasiaan', header: 'Kerahasiaan', cell: ({ getValue }) => {
      const v = getValue();
      return <span className={`inline-flex px-2 py-[3px] rounded-md text-[11px] font-semibold ${kerahasiaanStyle[v] || ''}`}>{v}</span>;
    }},
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'actions', header: '', cell: ({ row }) => (
      <div className="relative">
        <button onClick={() => setDropdownId(dropdownId === row.original.id ? null : row.original.id)} className="p-1.5 hover:bg-black/[0.04] rounded-lg transition-colors">
          <MoreHorizontal size={15} className="text-slate-400" />
        </button>
        {dropdownId === row.original.id && (
          <div className="absolute right-0 top-full mt-1 bg-white/95 backdrop-blur-xl border border-black/[0.06] rounded-xl shadow-xl py-1 z-10 w-36">
            <button className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] hover:bg-black/[0.03] text-slate-700"><Eye size={13} strokeWidth={1.8} /> Lihat Detail</button>
            <button className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] hover:bg-black/[0.03] text-slate-700"><Edit size={13} strokeWidth={1.8} /> Edit</button>
            <div className="h-px bg-black/[0.06] mx-2 my-0.5" />
            <button onClick={() => handleDelete(row.original)} className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] hover:bg-red-50/60 text-[#ff3b30]"><Trash2 size={13} strokeWidth={1.8} /> Hapus</button>
          </div>
        )}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Penerimaan Dokumen" description="Registrasi dan pengelolaan dokumen masuk">
        <button onClick={() => toast.success('Export PDF berhasil!')} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-black/5 text-[#1c1c1e] hover:bg-black/10">
          <Download size={15} strokeWidth={1.8} /> Export PDF
        </button>
        <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">
          <Plus size={15} /> Tambah Dokumen
        </button>
      </PageHeader>

      <DataTable data={data} columns={columns} searchPlaceholder="Cari dokumen..." />

      {/* Form Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Registrasi Dokumen Baru" size="lg"
        footer={
          <>
            <button onClick={handlePreview} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-black/5 text-[#1c1c1e] hover:bg-black/10"><Eye size={14} strokeWidth={1.8} /> Preview</button>
            <button onClick={handleSubmit(onSubmit)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Simpan</button>
          </>
        }
      >
        <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">No. Dokumen *</label>
            <input {...register('noDokumen', { required: 'Wajib diisi' })} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/[0.03] border border-black/5 rounded-xl outline-none transition-all tracking-tight select-none cursor-not-allowed" readOnly />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Judul Dokumen *</label>
            <input {...register('judul', { required: 'Wajib diisi' })} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Masukkan judul" />
            {errors.judul && <p className="text-[11px] text-[#ff3b30] mt-1">{errors.judul.message}</p>}
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Pengirim *</label>
            <input {...register('pengirim', { required: 'Wajib diisi' })} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Divisi / unit pengirim" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Kategori</label>
            <select {...register('kategori')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight">
              <option value="">Pilih kategori</option>
              <option>Keuangan</option><option>SK Direksi</option><option>Kontrak</option>
              <option>Notulensi</option><option>Proposal</option><option>Audit</option>
              <option>MOU</option><option>SOP</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Klasifikasi</label>
            <input {...register('klasifikasi')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Kode klasifikasi" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Tingkat Kerahasiaan</label>
            <select {...register('tingkatKerahasiaan')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight">
              <option value="Biasa">Biasa</option><option value="Terbatas">Terbatas</option>
              <option value="Rahasia">Rahasia</option><option value="Sangat Rahasia">Sangat Rahasia</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Lokasi Penyimpanan</label>
            <input {...register('lokasi')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Rak/ordner" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Ordner</label>
            <input {...register('ordner')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Kode ordner" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Keterangan</label>
            <textarea {...register('keterangan')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" rows={3} placeholder="Keterangan tambahan" />
          </div>
        </form>
      </Modal>

      {/* Preview */}
      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Preview Dokumen" size="md">
        {previewData && (
          <div className="space-y-3">
            {Object.entries({ 'No. Dokumen': previewData.noDokumen, 'Judul': previewData.judul, 'Pengirim': previewData.pengirim, 'Kategori': previewData.kategori, 'Klasifikasi': previewData.klasifikasi, 'Kerahasiaan': previewData.tingkatKerahasiaan, 'Lokasi': previewData.lokasi, 'Ordner': previewData.ordner, 'Keterangan': previewData.keterangan }).map(([k, v]) => (
              <div key={k} className="flex text-[13px] py-2.5 border-b border-black/[0.04] last:border-0">
                <span className="w-36 text-slate-400 flex-shrink-0">{k}</span>
                <span className="font-medium text-slate-800">{v || '-'}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={confirmDelete}
        title="Hapus Dokumen" message={`Yakin ingin menghapus dokumen "${selected?.judul}"? Tindakan ini tidak dapat dibatalkan.`}
      />
    </div>
  );
}
