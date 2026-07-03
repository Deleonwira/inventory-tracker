import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeLabels = {
  '/': 'Dashboard', '/penerimaan': 'Penerimaan Dokumen', '/klasifikasi': 'Klasifikasi Arsip',
  '/alih-media': 'Alih Media Digital', '/peminjaman': 'Peminjaman Arsip', '/pemeliharaan': 'Pemeliharaan Arsip',
  '/retensi': 'Retensi & Disposal', '/alih-lokasi': 'Alih Lokasi Arsip', '/audit-trail': 'Audit Trail',
  '/laporan': 'Laporan', '/pengaturan': 'Pengaturan',
};

export default function Breadcrumb() {
  const location = useLocation();
  if (location.pathname === '/') return null;
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const crumbs = pathSegments.map((_, index) => {
    const path = '/' + pathSegments.slice(0, index + 1).join('/');
    return { label: routeLabels[path] || pathSegments[index], path };
  });

  return (
    <nav className="flex items-center gap-1.5 text-[13px] mb-6">
      <Link to="/" className="text-slate-400 hover:text-[#007aff] transition-colors">
        <Home size={14} strokeWidth={1.8} />
      </Link>
      {crumbs.map((crumb, i) => (
        <span key={crumb.path} className="flex items-center gap-1.5">
          <ChevronRight size={12} className="text-slate-300" />
          {i === crumbs.length - 1 ? (
            <span className="font-medium text-slate-700">{crumb.label}</span>
          ) : (
            <Link to={crumb.path} className="text-slate-400 hover:text-[#007aff] transition-colors">{crumb.label}</Link>
          )}
        </span>
      ))}
    </nav>
  );
}
