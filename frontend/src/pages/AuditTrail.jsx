import { useState, useEffect } from 'react';
import { Download, Filter } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import api from '../api/axios';
import { formatDateTime } from '../utils/helpers';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function AuditTrail() {
  const [data, setData] = useState([]);

  const [filterModule, setFilterModule] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');

  const fetchAuditTrail = async () => {
    try {

      const res = await api.get('/audit-trail');
      setData(res.data.data);
    } catch (error) {
      toast.error('Gagal memuat log audit: ' + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    fetchAuditTrail();
  }, []);

  const filtered = data.filter(d =>
    (!filterModule || d.modul === filterModule) &&
    (!filterSeverity || d.severity === filterSeverity)
  );

  const modules = [...new Set(data.map(d => d.modul))];

  const actionColors = {
    'CREATE': 'success', 'UPDATE': 'info', 'DELETE': 'danger', 'LOGIN': 'primary',
    'LOGIN_FAILED': 'danger', 'UPLOAD': 'info', 'BORROW': 'warning', 'CONFIG': 'warning',
  };

  const sevStyle = {
    'info': 'bg-[#007aff]/10 text-[#007aff]',
    'warning': 'bg-[#ff9f0a]/10 text-[#cc7a00]',
    'danger': 'bg-[#ff3b30]/10 text-[#d63027]',
    'success': 'bg-[#34c759]/10 text-[#28a745]',
  };

  const columns = [
    { accessorKey: 'timestamp', header: 'Waktu', cell: ({ getValue }) => <span className="text-[12px] text-slate-500 whitespace-nowrap">{formatDateTime(getValue())}</span> },
    { accessorKey: 'user', header: 'User', cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> },
    { accessorKey: 'aksi', header: 'Aksi', cell: ({ getValue }) => <Badge variant={actionColors[getValue()] || 'default'}>{getValue()}</Badge> },
    { accessorKey: 'modul', header: 'Modul', cell: ({ getValue }) => <span className="text-[12px]">{getValue()}</span> },
    { accessorKey: 'detail', header: 'Detail', cell: ({ getValue }) => <span className="text-slate-500 max-w-[250px] truncate block">{getValue()}</span> },
    { accessorKey: 'ip', header: 'IP', cell: ({ getValue }) => <span className="font-mono text-[11px] text-slate-400">{getValue()}</span> },
    { accessorKey: 'severity', header: 'Severity', cell: ({ getValue }) => (
      <span className={`inline-flex px-2 py-[3px] rounded-md text-[11px] font-semibold ${sevStyle[getValue()]}`}>{getValue()}</span>
    )},
  ];

  return (
    <div>
      <PageHeader title="Audit Trail" description="Log aktivitas dan tracking perubahan sistem">
        <button className="inline-flex items-center justify-center gap-2 font-medium rounded-xl text-sm px-5 py-2.5 transition-all cursor-pointer border-none tracking-tight active:scale-97 active:opacity-85 bg-black/5 text-[#1c1c1e] hover:bg-black/10"><Download size={15} strokeWidth={1.8} /> Export</button>
      </PageHeader>

      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter size={14} strokeWidth={2} />
          <span className="text-[12px] font-medium">Filter:</span>
        </div>
        <select value={filterModule} onChange={e => setFilterModule(e.target.value)} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight w-auto py-1.5 px-3 text-[12px]">
          <option value="">Semua Modul</option>
          {modules.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight w-auto py-1.5 px-3 text-[12px]">
          <option value="">Semua Severity</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </select>
        {(filterModule || filterSeverity) && (
          <button onClick={() => { setFilterModule(''); setFilterSeverity(''); }} className="text-[12px] text-[#007aff] font-medium active:scale-97 active:opacity-85 transition-all duration-150">
            Reset
          </button>
        )}
      </motion.div>

      <DataTable data={filtered} columns={columns} searchPlaceholder="Cari log aktivitas..." />
    </div>
  );
}
