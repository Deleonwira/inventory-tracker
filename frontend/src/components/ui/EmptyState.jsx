import { FileX } from 'lucide-react';

export default function EmptyState({ icon: Icon = FileX, title = 'Data tidak ditemukan', description = 'Belum ada data yang tersedia saat ini.', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="w-14 h-14 bg-black/[0.04] rounded-2xl flex items-center justify-center mb-4">
        <Icon size={24} strokeWidth={1.5} className="text-slate-400" />
      </div>
      <h3 className="text-[15px] font-semibold text-slate-700 mb-1">{title}</h3>
      <p className="text-[13px] text-slate-400 text-center max-w-sm mb-4">{description}</p>
      {action}
    </div>
  );
}
