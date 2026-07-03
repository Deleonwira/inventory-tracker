import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

export const formatDate = (date) => {
  if (!date) return '-';
  try { return format(parseISO(date), 'dd MMM yyyy', { locale: id }); } catch { return date; }
};

export const formatDateTime = (date) => {
  if (!date) return '-';
  try { return format(parseISO(date), 'dd MMM yyyy HH:mm', { locale: id }); } catch { return date; }
};

export const formatRelative = (date) => {
  if (!date) return '-';
  try { return formatDistanceToNow(parseISO(date), { addSuffix: true, locale: id }); } catch { return date; }
};

export const generateDocNumber = (prefix = 'DOC') => {
  const year = new Date().getFullYear();
  const rand = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `${prefix}-${year}-${rand}`;
};

export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const truncate = (str, len = 50) => {
  if (!str) return '';
  return str.length > len ? str.substring(0, len) + '...' : str;
};

export const getInitials = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
};

export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export const kerahasiaanColors = {
  'Biasa': 'bg-slate-100 text-slate-700',
  'Terbatas': 'bg-blue-100 text-blue-700',
  'Rahasia': 'bg-amber-100 text-amber-700',
  'Sangat Rahasia': 'bg-red-100 text-red-700',
};

export const statusColors = {
  'Aktif': 'bg-green-100 text-green-700',
  'Diarsipkan': 'bg-blue-100 text-blue-700',
  'Dipinjam': 'bg-amber-100 text-amber-700',
  'Dikembalikan': 'bg-green-100 text-green-700',
  'Terlambat': 'bg-red-100 text-red-700',
  'Selesai': 'bg-green-100 text-green-700',
  'Terjadwal': 'bg-blue-100 text-blue-700',
  'Belum': 'bg-slate-100 text-slate-600',
  'Jatuh Tempo': 'bg-amber-100 text-amber-700',
  'Expired': 'bg-red-100 text-red-700',
};

export const severityColors = {
  'info': 'bg-blue-100 text-blue-700',
  'warning': 'bg-amber-100 text-amber-700',
  'danger': 'bg-red-100 text-red-700',
  'success': 'bg-green-100 text-green-700',
};
