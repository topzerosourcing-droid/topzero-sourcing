import React, { useState, useRef } from 'react';
import { UploadCloud, AlertCircle, Loader2 } from 'lucide-react';

interface FileUploaderProps {
  onUploadComplete: (file: { name: string; url: string; size: string; type: string }) => void;
  allowedTypes?: string[];
  maxSizeMB?: number;
  id?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onUploadComplete,
  allowedTypes = ['.pdf', '.doc', '.docx', '.jpg', '.png', '.xlsx'],
  maxSizeMB = 10,
  id = 'file-uploader'
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setError(null);
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    // Check type
    if (allowedTypes.length > 0 && !allowedTypes.includes(extension)) {
      setError(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
      return;
    }

    // Check size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File is too large. Maximum size is ${maxSizeMB}MB.`);
      return;
    }

    setUploading(true);
    setProgress(0);
    setCurrentFile(file.name);

    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setUploading(false);
            setProgress(0);
            setCurrentFile(null);
            
            // Generate mock url
            const sizeStr = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
            onUploadComplete({
              name: file.name,
              url: '#', // Simulate a link
              size: sizeStr,
              type: file.type || 'application/octet-stream'
            });
          }, 400);
          return 100;
        }
        return prev + Math.floor(Math.random() * 20) + 10;
      });
    }, 150);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id={id} className="space-y-3 text-left">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={triggerSelect}
        className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-blue-500 bg-blue-500/5 text-blue-400'
            : 'border-slate-800 bg-slate-950/40 hover:bg-slate-950/60 hover:border-slate-700 text-slate-400'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileSelect}
          className="hidden"
          accept={allowedTypes.join(',')}
        />

        {uploading ? (
          <div className="space-y-3 w-full max-w-xs">
            <Loader2 className="mx-auto text-blue-500 animate-spin" size={32} />
            <div className="space-y-1">
              <p className="text-[11px] font-mono font-bold text-slate-300 truncate">{currentFile}</p>
              <p className="text-[10px] text-slate-500 font-mono">Uploading... {progress}%</p>
            </div>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-500 h-full rounded-full transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="mx-auto w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-slate-500">
              <UploadCloud size={20} />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-slate-300">
                Drag &amp; drop file, or <span className="text-blue-500">browse</span>
              </p>
              <p className="text-[10px] text-slate-500">
                Supports: {allowedTypes.join(', ')} (Max {maxSizeMB}MB)
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-2.5 text-rose-400 text-xs">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
