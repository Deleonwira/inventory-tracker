import { useState, useEffect } from 'react';
import { Plus, FolderTree } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function KlasifikasiArsip() {
  const [data, setData] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchKlasifikasi = async () => {
    try {

      const res = await api.get('/klasifikasi');
      // Map database schema fields (snake_case) to frontend (camelCase)
      const mapped = res.data.data.map(k => ({
        id: k.id,
        kode: k.kode,
        nama: k.nama,
        deskripsi: k.deskripsi,
        jumlahArsip: k.jumlah_arsip || 0,
        retensi: k.retensi,
        indukKode: k.induk_kode
      }));
      setData(mapped);
    } catch (error) {
      toast.error('Gagal memuat klasifikasi: ' + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    fetchKlasifikasi();
  }, []);

  const onSubmit = async (formData) => {
    try {
      const payload = {
        kode: formData.kode,
        nama: formData.nama,
        deskripsi: formData.deskripsi,
        retensi: formData.retensi
      };
      await api.post('/klasifikasi', payload);
      setModalOpen(false); 
      reset();
      toast.success('Klasifikasi berhasil ditambahkan!');
      fetchKlasifikasi();
    } catch (error) {
      toast.error('Gagal menambahkan klasifikasi: ' + (error.response?.data?.error || error.message));
    }
  };

  const columns = [
    { accessorKey: 'kode', header: 'Kode', cell: ({ getValue }) => (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#007aff]/10 text-[#007aff] rounded-lg text-[12px] font-bold font-mono">
        <FolderTree size={12} strokeWidth={2} />{getValue()}
      </span>
    )},
    { accessorKey: 'nama', header: 'Nama Klasifikasi', cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> },
    { accessorKey: 'deskripsi', header: 'Deskripsi', cell: ({ getValue }) => <span className="text-slate-500 max-w-[220px] truncate block">{getValue()}</span> },
    { accessorKey: 'jumlahArsip', header: 'Jumlah Arsip', cell: ({ getValue }) => <span className="font-semibold">{getValue()}</span> },
    { accessorKey: 'retensi', header: 'Masa Retensi', cell: ({ getValue }) => {
      const v = getValue();
      const variant = v === 'Permanen' ? 'purple' : v === '10 Tahun' ? 'danger' : v === '5 Tahun' ? 'warning' : 'info';
      return <Badge variant={variant}>{v}</Badge>;
    }},
  ];

  return (
    <div>
      <PageHeader title="Klasifikasi Arsip" description="Manajemen kode klasifikasi dan ordner arsip">
        <button onClick={() => { reset(); setModalOpen(true); }} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">
          <Plus size={15} /> Tambah Klasifikasi
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Klasifikasi', value: data.length, color: 'text-[#007aff]' },
          { label: 'Total Arsip', value: data.reduce((a, c) => a + c.jumlahArsip, 0), color: 'text-[#34c759]' },
          { label: 'Retensi Permanen', value: data.filter(d => d.retensi === 'Permanen').length, color: 'text-[#5856d6]' },
          { label: 'Retensi Terbatas', value: data.filter(d => d.retensi !== 'Permanen').length, color: 'text-[#ff9f0a]' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5">
            <p className="text-[12px] text-slate-400 uppercase tracking-wide">{s.label}</p>
            <p className={`text-[26px] font-bold mt-1.5 tracking-tight ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      <DataTable data={data} columns={columns} searchPlaceholder="Cari klasifikasi..." />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Klasifikasi Baru" size="md"
        footer={<button onClick={handleSubmit(onSubmit)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Simpan</button>}
      >
        <form className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Kode Klasifikasi *</label>
            <input {...register('kode', { required: 'Wajib' })} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Contoh: KU" />
            {errors.kode && <p className="text-[11px] text-[#ff3b30] mt-1">{errors.kode.message}</p>}
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Nama *</label>
            <input {...register('nama', { required: 'Wajib' })} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" placeholder="Nama klasifikasi" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Deskripsi</label>
            <textarea {...register('deskripsi')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" rows={2} />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-600 mb-1.5">Masa Retensi</label>
            <select {...register('retensi')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight">
              <option>3 Tahun</option><option>5 Tahun</option><option>10 Tahun</option><option>Permanen</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
