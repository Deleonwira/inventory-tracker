import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/layout/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PenerimaanDokumen from './pages/PenerimaanDokumen';
import KlasifikasiArsip from './pages/KlasifikasiArsip';
import AlihMediaDigital from './pages/AlihMediaDigital';
import PeminjamanArsip from './pages/PeminjamanArsip';
import PemeliharaanArsip from './pages/PemeliharaanArsip';
import RetensiDisposal from './pages/RetensiDisposal';
import AlihLokasiArsip from './pages/AlihLokasiArsip';
import AuditTrail from './pages/AuditTrail';
import Laporan from './pages/Laporan';
import Pengaturan from './pages/Pengaturan';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="penerimaan" element={<PenerimaanDokumen />} />
            <Route path="klasifikasi" element={<KlasifikasiArsip />} />
            <Route path="alih-media" element={<AlihMediaDigital />} />
            <Route path="peminjaman" element={<PeminjamanArsip />} />
            <Route path="pemeliharaan" element={<PemeliharaanArsip />} />
            <Route path="retensi" element={<RetensiDisposal />} />
            <Route path="alih-lokasi" element={<AlihLokasiArsip />} />
            <Route path="audit-trail" element={<AuditTrail />} />
            <Route path="laporan" element={<Laporan />} />
            <Route path="pengaturan" element={<Pengaturan />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '14px',
            background: 'rgba(28,28,30,0.92)',
            backdropFilter: 'blur(20px)',
            color: '#fff',
            fontSize: '13px',
            fontWeight: '500',
            padding: '10px 16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
            letterSpacing: '-0.01em',
          },
        }}
      />
    </AuthProvider>
  );
}
