import { useState, useCallback } from 'react';
import { Upload, X, FileText, Image } from 'lucide-react';
import { cn, formatFileSize } from '../../utils/helpers';

export default function FileUploader({ onFilesChange, maxFiles = 10, maxSizeMB = 25, className }) {
  const [files, setFiles] = useState([]);
  const [dragOver, setDragOver] = useState(false);

  const addFiles = useCallback((newFiles) => {
    const valid = Array.from(newFiles).filter(f => {
      const ext = '.' + f.name.split('.').pop().toLowerCase();
      return ['.pdf', '.jpg', '.jpeg', '.png'].includes(ext) && f.size <= maxSizeMB * 1024 * 1024;
    });
    setFiles(prev => {
      const updated = [...prev, ...valid.map(f => ({ file: f, id: Math.random().toString(36).slice(2), progress: 100, name: f.name, size: f.size, type: f.type }))].slice(0, maxFiles);
      onFilesChange?.(updated);
      return updated;
    });
  }, [maxFiles, maxSizeMB, onFilesChange]);

  const removeFile = (id) => {
    setFiles(prev => { const u = prev.filter(f => f.id !== id); onFilesChange?.(u); return u; });
  };

  const handleDrop = (e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); };
  const FileIcon = (type) => type?.startsWith('image/') ? Image : FileText;

  return (
    <div className={cn('space-y-3', className)}>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200',
          dragOver ? 'border-[#007aff] bg-[#007aff]/[0.04]' : 'border-black/[0.08] hover:border-[#007aff]/40 hover:bg-black/[0.01]'
        )}
        onClick={() => document.getElementById('file-upload-input')?.click()}
      >
        <Upload size={28} strokeWidth={1.5} className={cn('mx-auto mb-3', dragOver ? 'text-[#007aff]' : 'text-slate-400')} />
        <p className="text-[14px] font-medium text-slate-700">Drag & drop file atau <span className="text-[#007aff]">pilih file</span></p>
        <p className="text-[12px] text-slate-400 mt-1">PDF, JPG, PNG · Maks. {maxSizeMB}MB · Maks. {maxFiles} file</p>
        <input id="file-upload-input" type="file" className="hidden" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => addFiles(e.target.files)} />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map(f => {
            const FIcon = FileIcon(f.type);
            return (
              <div key={f.id} className="flex items-center gap-3 p-3 bg-black/[0.02] rounded-xl">
                <div className="w-9 h-9 bg-[#007aff]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FIcon size={16} className="text-[#007aff]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-slate-700 truncate">{f.name}</p>
                  <p className="text-[11px] text-slate-400">{formatFileSize(f.size)}</p>
                </div>
                <div className="w-16 bg-black/[0.06] rounded-full h-1">
                  <div className="bg-[#34c759] h-1 rounded-full" style={{ width: `${f.progress}%` }} />
                </div>
                <button onClick={() => removeFile(f.id)} className="p-1 hover:bg-black/[0.06] rounded-lg text-slate-400 hover:text-[#ff3b30] transition-colors">
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
