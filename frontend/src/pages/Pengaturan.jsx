import { useState, useEffect } from 'react';
import { Users, Database, Mail, Timer, Save, Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { useForm } from 'react-hook-form';
import api from '../api/axios';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'master', label: 'Master Data', icon: Database },
  { id: 'users', label: 'Manajemen User', icon: Users },
  { id: 'smtp', label: 'SMTP', icon: Mail },
  { id: 'retensi', label: 'Retensi', icon: Timer },
];

export default function Pengaturan() {
  const [activeTab, setActiveTab] = useState('master');
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userList, setUserList] = useState([]);
  const [masterData, setMasterData] = useState({ lokasi: [], kategori: [], divisi: [] });
  const [loading, setLoading] = useState(true);
  
  const { register, handleSubmit, reset } = useForm();

  const fetchSettingsData = async () => {
    try {
      setLoading(true);
      const [usersRes, lokasiRes, kategoriRes, divisiRes] = await Promise.all([
        api.get('/pengaturan/users'),
        api.get('/pengaturan/lokasi'),
        api.get('/pengaturan/kategori'),
        api.get('/pengaturan/divisi')
      ]);

      setUserList(usersRes.data.data);
      setMasterData({
        lokasi: lokasiRes.data.data,
        kategori: kategoriRes.data.data,
        divisi: divisiRes.data.data
      });
    } catch (error) {
      toast.error('Gagal memuat pengaturan: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const handleAddUser = async (formData) => {
    try {
      await api.post('/pengaturan/users', {
        username: formData.username,
        password: formData.password || '123456', // Default password
        name: formData.name,
        role: formData.role,
        email: formData.email
      });
      toast.success('User berhasil ditambahkan');
      setUserModalOpen(false);
      reset();
      fetchSettingsData();
    } catch (error) {
      toast.error('Gagal menambah user: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Yakin ingin menghapus user ini?')) return;
    try {
      await api.delete(`/pengaturan/users/${id}`);
      toast.success('User berhasil dihapus');
      fetchSettingsData();
    } catch (error) {
      toast.error('Gagal menghapus user: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleAddMasterItem = async (type) => {
    const nama = window.prompt(`Masukkan nama ${type} baru:`);
    if (!nama) return;
    try {
      await api.post(`/pengaturan/${type}`, { nama });
      toast.success(`${type} berhasil ditambahkan`);
      fetchSettingsData();
    } catch (error) {
      toast.error(`Gagal menambah ${type}: ` + (error.response?.data?.error || error.message));
    }
  };

  const handleDeleteMasterItem = async (type, id) => {
    if (!window.confirm(`Yakin ingin menghapus item ${type} ini?`)) return;
    try {
      await api.delete(`/pengaturan/${type}/${id}`);
      toast.success(`${type} berhasil dihapus`);
      fetchSettingsData();
    } catch (error) {
      toast.error(`Gagal menghapus ${type}: ` + (error.response?.data?.error || error.message));
    }
  };

  const roleStyle = { admin: 'bg-[#ff3b30]/10 text-[#ff3b30]', arsiparis: 'bg-[#007aff]/10 text-[#007aff]', viewer: 'bg-black/[0.05] text-slate-600' };



  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007aff]" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Pengaturan" description="Konfigurasi sistem dan manajemen data" />

      {/* Tabs */}
      <div className="flex gap-1 mb-8 bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-1.5 overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-[13px] font-medium transition-all duration-200 whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#007aff] text-white shadow-sm shadow-blue-500/20'
                : 'text-slate-500 hover:bg-black/[0.04] hover:text-slate-700'
            }`}>
            <tab.icon size={15} strokeWidth={1.8} /> {tab.label}
          </button>
        ))}
      </div>

      <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {/* Master Data */}
        {activeTab === 'master' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {Object.entries(masterData).map(([key, items]) => (
              <div key={key} className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[14px] font-semibold text-slate-800 capitalize">{key}</h3>
                  <button onClick={() => handleAddMasterItem(key)} className="text-[12px] text-[#007aff] font-medium flex items-center gap-1 active:scale-97 active:opacity-85 transition-all duration-150"><Plus size={12} /> Tambah</button>
                </div>
                <div className="space-y-1">
                  {items.map(item => (
                    <div key={item.id || item.nama || item} className="flex items-center justify-between p-2.5 bg-black/[0.02] rounded-xl text-[13px] group">
                      <span className="text-slate-700">{item.nama || item}</span>
                      <div className="flex gap-0.5 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleDeleteMasterItem(key, item.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={12} className="text-[#ff3b30]" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[14px] font-semibold text-slate-800">Daftar User</h3>
              <button onClick={() => { reset(); setUserModalOpen(true); }} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20 text-[12px] py-1.5">
                <Plus size={13} /> Tambah User
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-black/[0.06]">
                    {['Nama', 'Username', 'Email', 'Role', 'Status', ''].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {userList.map(u => (
                    <tr key={u.id} className="border-b border-black/[0.03] hover:bg-black/[0.015] transition-colors">
                      <td className="px-4 py-3.5 text-[13px] font-medium text-slate-800">{u.name}</td>
                      <td className="px-4 py-3.5 text-[13px] text-slate-500">{u.username}</td>
                      <td className="px-4 py-3.5 text-[13px] text-slate-500">{u.email}</td>
                      <td className="px-4 py-3.5"><span className={`px-2 py-[3px] rounded-md text-[11px] font-semibold ${roleStyle[u.role]}`}>{u.role}</span></td>
                      <td className="px-4 py-3.5"><span className="px-2 py-[3px] bg-[#34c759]/10 text-[#28a745] rounded-md text-[11px] font-semibold">{u.status}</span></td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-0.5">
                          <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={13} className="text-[#ff3b30]" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SMTP */}
        {activeTab === 'smtp' && (
          <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6 max-w-2xl">
            <h3 className="text-[14px] font-semibold text-slate-800 mb-5">Konfigurasi Email (SMTP)</h3>
            <form className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">SMTP Host</label><input className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" defaultValue="smtp.gmail.com" /></div>
                <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Port</label><input className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" defaultValue="587" /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Username</label><input className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" defaultValue="noreply@sgs.co.id" /></div>
                <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Password</label><input type="password" className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" defaultValue="********" /></div>
              </div>
              <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Encryption</label>
                <select className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight"><option>TLS</option><option>SSL</option><option>None</option></select></div>
              <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Email Pengirim</label><input className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" defaultValue="noreply@sgs.co.id" /></div>
              <button type="button" onClick={() => toast.success('SMTP berhasil disimpan!')} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20 mt-2">
                <Save size={15} strokeWidth={1.8} /> Simpan
              </button>
            </form>
          </div>
        )}

        {/* Retensi */}
        {activeTab === 'retensi' && (
          <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-6 max-w-2xl">
            <h3 className="text-[14px] font-semibold text-slate-800 mb-5">Pengaturan Retensi Default</h3>
            <form className="space-y-2.5">
              {[
                { label: 'Keuangan', value: '10' }, { label: 'Surat Keputusan', value: 'Permanen' },
                { label: 'Kontrak', value: '5' }, { label: 'Notulensi', value: '3' },
                { label: 'Proposal', value: '5' }, { label: 'Audit', value: '10' }, { label: 'SOP', value: 'Permanen' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between p-3.5 bg-black/[0.02] rounded-xl">
                  <span className="text-[13px] font-medium text-slate-700">{item.label}</span>
                  <select defaultValue={item.value} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight w-auto py-1.5 px-3 text-[13px]">
                    <option value="1">1 Tahun</option><option value="3">3 Tahun</option>
                    <option value="5">5 Tahun</option><option value="10">10 Tahun</option>
                    <option value="Permanen">Permanen</option>
                  </select>
                </div>
              ))}
              <button type="button" onClick={() => toast.success('Retensi disimpan!')} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20 mt-4">
                <Save size={15} strokeWidth={1.8} /> Simpan
              </button>
            </form>
          </div>
        )}
      </motion.div>

      <Modal isOpen={userModalOpen} onClose={() => setUserModalOpen(false)} title="Tambah User Baru" size="md"
        footer={<button onClick={handleSubmit(handleAddUser)} className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-[#007aff] text-white hover:bg-[#0066d6] hover:shadow-lg hover:shadow-blue-500/20">Simpan</button>}
      >
        <form className="space-y-4">
          {[
            { name: 'name', label: 'Nama Lengkap', type: 'text' },
            { name: 'username', label: 'Username', type: 'text' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'password', label: 'Password (min. 6 karakter)', type: 'password' },
          ].map(f => (
            <div key={f.name}><label className="block text-[13px] font-medium text-slate-600 mb-1.5">{f.label}</label><input {...register(f.name, { required: true })} type={f.type} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight" /></div>
          ))}
          <div><label className="block text-[13px] font-medium text-slate-600 mb-1.5">Role</label>
            <select {...register('role')} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight"><option value="arsiparis">Arsiparis</option><option value="viewer">Viewer</option><option value="admin">Admin</option></select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
