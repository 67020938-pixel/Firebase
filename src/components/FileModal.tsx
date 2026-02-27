import { useEffect, useState } from 'react';
import { DriveFile } from '../lib/db';
import { X, Download, Maximize2 } from 'lucide-react';
import { format } from 'date-fns';

interface FileModalProps {
  file: DriveFile;
  onClose: () => void;
}

export function FileModal({ file, onClose }: FileModalProps) {
  const [content, setContent] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (file.type.startsWith('text/') || file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (e) => setContent(e.target?.result as string);
      reader.readAsText(file.data);
    }
  }, [file]);

  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  const isAudio = file.type.startsWith('audio/');
  const isPdf = file.type === 'application/pdf';
  const isText = file.type.startsWith('text/') || file.type === 'application/json';

  const [fileUrl, setFileUrl] = useState<string>('');

  useEffect(() => {
    const url = URL.createObjectURL(file.data);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file.data]);

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/80 backdrop-blur-sm">
      <div className={`bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${isFullscreen ? 'fixed inset-4 w-auto h-auto' : 'w-full max-w-5xl max-h-[90vh]'}`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-neutral-900 truncate max-w-md" title={file.name}>
              {file.name}
            </h2>
            <span className="text-sm text-neutral-500 bg-neutral-100 px-3 py-1 rounded-full">
              {format(file.uploadDate, 'MMM d, yyyy h:mm a')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleDownload}
              className="p-2 text-neutral-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 text-neutral-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
              title="Toggle Fullscreen"
            >
              <Maximize2 className="w-5 h-5" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-neutral-50 flex items-center justify-center p-6">
          {isImage && (
            <img 
              src={fileUrl} 
              alt={file.name} 
              className="max-w-full max-h-full object-contain rounded-xl shadow-sm"
            />
          )}
          
          {isVideo && (
            <video 
              src={fileUrl} 
              controls 
              className="max-w-full max-h-full rounded-xl shadow-sm"
            />
          )}
          
          {isAudio && (
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm flex flex-col items-center gap-6">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              </div>
              <audio src={fileUrl} controls className="w-full" />
            </div>
          )}
          
          {isPdf && (
            <iframe 
              src={fileUrl} 
              className="w-full h-full min-h-[600px] rounded-xl shadow-sm border border-neutral-200"
              title={file.name}
            />
          )}
          
          {isText && content !== null && (
            <div className="w-full h-full bg-white p-6 rounded-xl shadow-sm border border-neutral-200 overflow-auto">
              <pre className="text-sm font-mono text-neutral-800 whitespace-pre-wrap">
                {content}
              </pre>
            </div>
          )}
          
          {!isImage && !isVideo && !isAudio && !isPdf && !isText && (
            <div className="flex flex-col items-center justify-center text-neutral-500 bg-white p-12 rounded-2xl shadow-sm border border-neutral-200">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-16 h-16 mb-4 text-neutral-300">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" x2="8" y1="13" y2="13" />
                <line x1="16" x2="8" y1="17" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              <p className="text-lg font-medium text-neutral-700 mb-2">No preview available</p>
              <p className="text-sm mb-6 text-center max-w-xs">This file type cannot be previewed in the browser. Please download it to view.</p>
              <button 
                onClick={handleDownload}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full font-medium transition-colors shadow-sm"
              >
                Download File
              </button>
            </div>
          )}
        </div>
        
        {file.notes && (
          <div className="p-6 bg-white border-t border-neutral-100">
            <h3 className="text-sm font-semibold text-neutral-900 mb-2 flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-emerald-500">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" x2="8" y1="13" y2="13" />
                <line x1="16" x2="8" y1="17" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              Notes
            </h3>
            <p className="text-neutral-600 text-sm whitespace-pre-wrap leading-relaxed">
              {file.notes}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
