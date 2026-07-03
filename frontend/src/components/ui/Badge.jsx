import { cn } from '../../utils/helpers';

export default function Badge({ children, variant = 'default', className }) {
  const variants = {
    default: 'bg-black/[0.05] text-slate-600',
    primary: 'bg-[#007aff]/10 text-[#007aff]',
    success: 'bg-[#34c759]/10 text-[#28a745]',
    warning: 'bg-[#ff9f0a]/10 text-[#cc7a00]',
    danger: 'bg-[#ff3b30]/10 text-[#d63027]',
    info: 'bg-[#5ac8fa]/10 text-[#0a84ff]',
    purple: 'bg-[#5856d6]/10 text-[#5856d6]',
  };

  return (
    <span className={cn(
      'inline-flex items-center px-2 py-[3px] rounded-md text-[11px] font-semibold tracking-wide',
      variants[variant] || variant,
      className
    )}>
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }) {
  const colorMap = {
    'Aktif': 'success', 'Diarsipkan': 'primary', 'Dipinjam': 'warning',
    'Dikembalikan': 'success', 'Terlambat': 'danger', 'Selesai': 'success',
    'Terjadwal': 'info', 'Belum': 'default', 'Jatuh Tempo': 'warning',
    'Expired': 'danger', 'Pending': 'warning', 'Approved': 'success', 'Rejected': 'danger',
  };
  return <Badge variant={colorMap[status] || 'default'} className={className}>{status}</Badge>;
}
