// ============================================================
// MOCK DATA — Sistem Pengelolaan Arsip Dokumen SGS
// ============================================================

export const mockUsers = [
  { id: 1, username: 'admin', password: 'admin123', name: 'Administrator', role: 'admin', email: 'admin@sgs.co.id', avatar: null },
  { id: 2, username: 'arsiparis', password: 'arsip123', name: 'Budi Santoso', role: 'arsiparis', email: 'budi@sgs.co.id', avatar: null },
  { id: 3, username: 'viewer', password: 'view123', name: 'Siti Rahma', role: 'viewer', email: 'siti@sgs.co.id', avatar: null },
];

export const mockDokumen = [
  { id: 1, noDokumen: 'DOC-2026-0001', judul: 'Laporan Keuangan Q1 2026', pengirim: 'Divisi Keuangan', tanggalTerima: '2026-01-15', kategori: 'Keuangan', klasifikasi: 'KU-001', tingkatKerahasiaan: 'Rahasia', status: 'Diarsipkan', lokasi: 'Rak A-01', ordner: 'ORD-001', keterangan: 'Laporan keuangan kuartal pertama', petugas: 'Budi Santoso' },
  { id: 2, noDokumen: 'DOC-2026-0002', judul: 'Surat Keputusan Direksi No. 15/2026', pengirim: 'Direksi', tanggalTerima: '2026-01-20', kategori: 'SK Direksi', klasifikasi: 'SK-002', tingkatKerahasiaan: 'Sangat Rahasia', status: 'Diarsipkan', lokasi: 'Rak B-03', ordner: 'ORD-005', keterangan: 'SK pengangkatan pejabat', petugas: 'Budi Santoso' },
  { id: 3, noDokumen: 'DOC-2026-0003', judul: 'Kontrak Vendor PT Maju Jaya', pengirim: 'Divisi Procurement', tanggalTerima: '2026-02-01', kategori: 'Kontrak', klasifikasi: 'KT-003', tingkatKerahasiaan: 'Terbatas', status: 'Aktif', lokasi: 'Rak C-02', ordner: 'ORD-010', keterangan: 'Kontrak pengadaan alat tulis kantor', petugas: 'Siti Rahma' },
  { id: 4, noDokumen: 'DOC-2026-0004', judul: 'Notulensi Rapat Manajemen Februari', pengirim: 'Sekretariat', tanggalTerima: '2026-02-10', kategori: 'Notulensi', klasifikasi: 'NT-001', tingkatKerahasiaan: 'Biasa', status: 'Diarsipkan', lokasi: 'Rak A-05', ordner: 'ORD-002', keterangan: 'Rapat bulanan manajemen', petugas: 'Budi Santoso' },
  { id: 5, noDokumen: 'DOC-2026-0005', judul: 'Proposal Proyek Digitalisasi', pengirim: 'Divisi IT', tanggalTerima: '2026-02-15', kategori: 'Proposal', klasifikasi: 'PR-001', tingkatKerahasiaan: 'Terbatas', status: 'Aktif', lokasi: 'Rak D-01', ordner: 'ORD-015', keterangan: 'Proposal transformasi digital', petugas: 'Siti Rahma' },
  { id: 6, noDokumen: 'DOC-2026-0006', judul: 'Laporan Audit Internal 2025', pengirim: 'Divisi Audit', tanggalTerima: '2026-03-01', kategori: 'Audit', klasifikasi: 'AU-001', tingkatKerahasiaan: 'Sangat Rahasia', status: 'Diarsipkan', lokasi: 'Rak B-01', ordner: 'ORD-008', keterangan: 'Hasil audit internal tahun 2025', petugas: 'Budi Santoso' },
  { id: 7, noDokumen: 'DOC-2026-0007', judul: 'MOU Kerjasama dengan Universitas XYZ', pengirim: 'Divisi HRD', tanggalTerima: '2026-03-10', kategori: 'MOU', klasifikasi: 'MO-001', tingkatKerahasiaan: 'Biasa', status: 'Aktif', lokasi: 'Rak C-04', ordner: 'ORD-012', keterangan: 'Kerjasama program magang', petugas: 'Siti Rahma' },
  { id: 8, noDokumen: 'DOC-2026-0008', judul: 'SOP Pengelolaan Arsip v2.0', pengirim: 'Divisi Kearsipan', tanggalTerima: '2026-03-15', kategori: 'SOP', klasifikasi: 'SO-001', tingkatKerahasiaan: 'Biasa', status: 'Diarsipkan', lokasi: 'Rak A-02', ordner: 'ORD-003', keterangan: 'Revisi SOP pengelolaan arsip', petugas: 'Budi Santoso' },
];

export const mockKlasifikasi = [
  { id: 1, kode: 'KU', nama: 'Keuangan', deskripsi: 'Dokumen terkait keuangan dan anggaran', jumlahArsip: 45, retensi: '10 Tahun', indukKode: null },
  { id: 2, kode: 'SK', nama: 'Surat Keputusan', deskripsi: 'SK Direksi dan pejabat', jumlahArsip: 120, retensi: 'Permanen', indukKode: null },
  { id: 3, kode: 'KT', nama: 'Kontrak', deskripsi: 'Kontrak dan perjanjian kerja', jumlahArsip: 38, retensi: '5 Tahun', indukKode: null },
  { id: 4, kode: 'NT', nama: 'Notulensi', deskripsi: 'Notulensi rapat dan pertemuan', jumlahArsip: 200, retensi: '3 Tahun', indukKode: null },
  { id: 5, kode: 'PR', nama: 'Proposal', deskripsi: 'Proposal proyek dan kegiatan', jumlahArsip: 25, retensi: '5 Tahun', indukKode: null },
  { id: 6, kode: 'AU', nama: 'Audit', deskripsi: 'Laporan audit dan temuan', jumlahArsip: 15, retensi: '10 Tahun', indukKode: null },
  { id: 7, kode: 'MO', nama: 'MOU / Kerjasama', deskripsi: 'Memorandum of Understanding', jumlahArsip: 12, retensi: '5 Tahun', indukKode: null },
  { id: 8, kode: 'SO', nama: 'SOP', deskripsi: 'Standard Operating Procedure', jumlahArsip: 30, retensi: 'Permanen', indukKode: null },
];

export const mockPeminjaman = [
  { id: 1, noPeminjaman: 'PJM-2026-0001', noDokumen: 'DOC-2026-0003', judulDokumen: 'Kontrak Vendor PT Maju Jaya', peminjam: 'Ahmad Fadli', divisi: 'Procurement', tanggalPinjam: '2026-04-01', tanggalKembali: '2026-04-15', status: 'Dipinjam', tujuan: 'Review kontrak perpanjangan' },
  { id: 2, noPeminjaman: 'PJM-2026-0002', noDokumen: 'DOC-2026-0005', judulDokumen: 'Proposal Proyek Digitalisasi', peminjam: 'Dewi Lestari', divisi: 'IT', tanggalPinjam: '2026-03-20', tanggalKembali: '2026-04-03', status: 'Terlambat', tujuan: 'Referensi implementasi' },
  { id: 3, noPeminjaman: 'PJM-2026-0003', noDokumen: 'DOC-2026-0007', judulDokumen: 'MOU Kerjasama dengan Universitas XYZ', peminjam: 'Rina Wati', divisi: 'HRD', tanggalPinjam: '2026-04-05', tanggalKembali: '2026-04-19', status: 'Dipinjam', tujuan: 'Evaluasi program magang' },
  { id: 4, noPeminjaman: 'PJM-2026-0004', noDokumen: 'DOC-2026-0001', judulDokumen: 'Laporan Keuangan Q1 2026', peminjam: 'Hendra Kurnia', divisi: 'Keuangan', tanggalPinjam: '2026-03-01', tanggalKembali: '2026-03-15', status: 'Dikembalikan', tujuan: 'Audit internal' },
];

export const mockAlihMedia = [
  { id: 1, noDokumen: 'DOC-2026-0001', judulDokumen: 'Laporan Keuangan Q1 2026', namaFile: 'laporan_keuangan_q1_2026.pdf', ukuranFile: '2.4 MB', tipeFile: 'PDF', tanggalUpload: '2026-01-16', status: 'Selesai', petugas: 'Budi Santoso' },
  { id: 2, noDokumen: 'DOC-2026-0002', judulDokumen: 'Surat Keputusan Direksi No. 15/2026', namaFile: 'sk_direksi_15_2026.pdf', ukuranFile: '1.1 MB', tipeFile: 'PDF', tanggalUpload: '2026-01-21', status: 'Selesai', petugas: 'Budi Santoso' },
  { id: 3, noDokumen: 'DOC-2026-0004', judulDokumen: 'Notulensi Rapat Manajemen Februari', namaFile: 'notulensi_feb_2026.pdf', ukuranFile: '850 KB', tipeFile: 'PDF', tanggalUpload: '2026-02-11', status: 'Selesai', petugas: 'Siti Rahma' },
  { id: 4, noDokumen: 'DOC-2026-0006', judulDokumen: 'Laporan Audit Internal 2025', namaFile: null, ukuranFile: null, tipeFile: null, tanggalUpload: null, status: 'Belum', petugas: null },
];

export const mockPemeliharaan = [
  { id: 1, kode: 'MTN-2026-001', lokasi: 'Rak A-01', jenisPemeliharaan: 'Fumigasi', tanggalJadwal: '2026-04-15', tanggalSelesai: '2026-04-15', status: 'Selesai', petugas: 'Tim Maintenance', catatan: 'Fumigasi rutin triwulan' },
  { id: 2, kode: 'MTN-2026-002', lokasi: 'Ruang Arsip Utama', jenisPemeliharaan: 'Pengecekan Suhu & Kelembaban', tanggalJadwal: '2026-05-01', tanggalSelesai: null, status: 'Terjadwal', petugas: 'Budi Santoso', catatan: 'Pengecekan berkala bulanan' },
  { id: 3, kode: 'MTN-2026-003', lokasi: 'Rak B-01 s/d B-05', jenisPemeliharaan: 'Pembersihan Ordner', tanggalJadwal: '2026-05-10', tanggalSelesai: null, status: 'Terjadwal', petugas: 'Tim Maintenance', catatan: 'Pembersihan dan pengecekan kondisi ordner' },
];

export const mockRetensi = [
  { id: 1, noDokumen: 'DOC-2024-0150', judulDokumen: 'Notulensi Rapat Januari 2024', klasifikasi: 'Notulensi', masaRetensi: '3 Tahun', tanggalMasuk: '2024-01-20', tanggalExpired: '2027-01-20', status: 'Aktif', sisaHari: 240 },
  { id: 2, noDokumen: 'DOC-2023-0080', judulDokumen: 'Kontrak Vendor PT ABC', klasifikasi: 'Kontrak', masaRetensi: '5 Tahun', tanggalMasuk: '2023-06-15', tanggalExpired: '2028-06-15', status: 'Aktif', sisaHari: 750 },
  { id: 3, noDokumen: 'DOC-2021-0030', judulDokumen: 'Proposal Renovasi Gudang', klasifikasi: 'Proposal', masaRetensi: '5 Tahun', tanggalMasuk: '2021-03-10', tanggalExpired: '2026-03-10', status: 'Jatuh Tempo', sisaHari: 0 },
  { id: 4, noDokumen: 'DOC-2020-0022', judulDokumen: 'Notulensi Rapat Desember 2020', klasifikasi: 'Notulensi', masaRetensi: '3 Tahun', tanggalMasuk: '2020-12-15', tanggalExpired: '2023-12-15', status: 'Expired', sisaHari: -880 },
];

export const mockAuditTrail = [
  { id: 1, user: 'Budi Santoso', aksi: 'CREATE', modul: 'Penerimaan Dokumen', detail: 'Membuat dokumen baru DOC-2026-0008', timestamp: '2026-05-25T09:15:00', ip: '192.168.1.10', severity: 'info' },
  { id: 2, user: 'Siti Rahma', aksi: 'UPDATE', modul: 'Klasifikasi Arsip', detail: 'Mengubah klasifikasi DOC-2026-0003', timestamp: '2026-05-25T10:30:00', ip: '192.168.1.15', severity: 'info' },
  { id: 3, user: 'Admin', aksi: 'DELETE', modul: 'Retensi & Disposal', detail: 'Menghapus arsip expired DOC-2020-0022', timestamp: '2026-05-25T11:00:00', ip: '192.168.1.1', severity: 'warning' },
  { id: 4, user: 'Admin', aksi: 'LOGIN', modul: 'Autentikasi', detail: 'Login berhasil', timestamp: '2026-05-25T08:00:00', ip: '192.168.1.1', severity: 'info' },
  { id: 5, user: 'Unknown', aksi: 'LOGIN_FAILED', modul: 'Autentikasi', detail: 'Percobaan login gagal (username: test)', timestamp: '2026-05-25T07:45:00', ip: '192.168.1.50', severity: 'danger' },
  { id: 6, user: 'Budi Santoso', aksi: 'UPLOAD', modul: 'Alih Media Digital', detail: 'Upload file sk_direksi_15_2026.pdf', timestamp: '2026-05-24T14:20:00', ip: '192.168.1.10', severity: 'info' },
  { id: 7, user: 'Siti Rahma', aksi: 'BORROW', modul: 'Peminjaman Arsip', detail: 'Peminjaman PJM-2026-0003 oleh Rina Wati', timestamp: '2026-05-24T09:10:00', ip: '192.168.1.15', severity: 'info' },
  { id: 8, user: 'Admin', aksi: 'CONFIG', modul: 'Pengaturan', detail: 'Mengubah konfigurasi SMTP', timestamp: '2026-05-23T16:00:00', ip: '192.168.1.1', severity: 'warning' },
];

export const mockAlihLokasi = [
  { id: 1, noAlihLokasi: 'ALK-2026-001', noDokumen: 'DOC-2026-0004', judulDokumen: 'Notulensi Rapat Manajemen Februari', lokasiAsal: 'Rak A-03', lokasiTujuan: 'Rak A-05', tanggal: '2026-03-01', alasan: 'Reorganisasi rak arsip', petugas: 'Budi Santoso', status: 'Selesai' },
  { id: 2, noAlihLokasi: 'ALK-2026-002', noDokumen: 'DOC-2026-0001', judulDokumen: 'Laporan Keuangan Q1 2026', lokasiAsal: 'Rak A-01', lokasiTujuan: 'Rak A-01', tanggal: '2026-01-15', alasan: 'Penempatan awal', petugas: 'Budi Santoso', status: 'Selesai' },
];

export const mockNotifications = [
  { id: 1, judul: 'Arsip Jatuh Tempo', pesan: 'Proposal Renovasi Gudang telah melewati masa retensi', tipe: 'warning', waktu: '2026-05-25T08:00:00', dibaca: false },
  { id: 2, judul: 'Keterlambatan Pengembalian', pesan: 'Peminjaman PJM-2026-0002 oleh Dewi Lestari sudah terlambat', tipe: 'danger', waktu: '2026-05-25T07:00:00', dibaca: false },
  { id: 3, judul: 'Jadwal Maintenance', pesan: 'Pengecekan Suhu & Kelembaban dijadwalkan 1 Mei 2026', tipe: 'info', waktu: '2026-05-24T09:00:00', dibaca: true },
  { id: 4, judul: 'Dokumen Baru', pesan: 'SOP Pengelolaan Arsip v2.0 berhasil diarsipkan', tipe: 'success', waktu: '2026-05-23T14:00:00', dibaca: true },
];

export const mockDashboardStats = {
  totalDokumen: 1247,
  dokumenBulanIni: 38,
  arsipAktif: 856,
  arsipInaktif: 391,
  totalPeminjaman: 24,
  peminjamanAktif: 8,
  terlambat: 2,
  totalDigitalisasi: 980,
  belumDigitalisasi: 267,
  jadwalMaintenance: 3,
  arsipJatuhTempo: 5,
  storageUsed: 72,
};

export const mockChartData = {
  arsipPerBulan: [
    { bulan: 'Jan', masuk: 45, keluar: 12 },
    { bulan: 'Feb', masuk: 52, keluar: 8 },
    { bulan: 'Mar', masuk: 38, keluar: 15 },
    { bulan: 'Apr', masuk: 65, keluar: 20 },
    { bulan: 'Mei', masuk: 42, keluar: 10 },
  ],
  arsipPerKategori: [
    { nama: 'Keuangan', jumlah: 245 },
    { nama: 'SK Direksi', jumlah: 180 },
    { nama: 'Kontrak', jumlah: 156 },
    { nama: 'Notulensi', jumlah: 312 },
    { nama: 'Proposal', jumlah: 98 },
    { nama: 'Audit', jumlah: 65 },
    { nama: 'SOP', jumlah: 112 },
    { nama: 'Lainnya', jumlah: 79 },
  ],
};

export const mockLokasi = [
  { id: 1, kode: 'RAK-A', nama: 'Rak A', ruangan: 'Ruang Arsip Utama', kapasitas: 500, terisi: 320 },
  { id: 2, kode: 'RAK-B', nama: 'Rak B', ruangan: 'Ruang Arsip Utama', kapasitas: 500, terisi: 180 },
  { id: 3, kode: 'RAK-C', nama: 'Rak C', ruangan: 'Ruang Arsip Cadangan', kapasitas: 300, terisi: 210 },
  { id: 4, kode: 'RAK-D', nama: 'Rak D', ruangan: 'Ruang Arsip Cadangan', kapasitas: 300, terisi: 95 },
];

export const mockAktivitasTerbaru = [
  { id: 1, aksi: 'Dokumen baru DOC-2026-0008 ditambahkan', user: 'Budi Santoso', waktu: '5 menit lalu', tipe: 'create' },
  { id: 2, aksi: 'Peminjaman PJM-2026-0003 dicatat', user: 'Siti Rahma', waktu: '1 jam lalu', tipe: 'borrow' },
  { id: 3, aksi: 'File sk_direksi_15_2026.pdf diupload', user: 'Budi Santoso', waktu: '2 jam lalu', tipe: 'upload' },
  { id: 4, aksi: 'Klasifikasi DOC-2026-0003 diperbarui', user: 'Siti Rahma', waktu: '3 jam lalu', tipe: 'update' },
  { id: 5, aksi: 'Arsip DOC-2020-0022 expired & dihapus', user: 'Admin', waktu: '5 jam lalu', tipe: 'delete' },
];
