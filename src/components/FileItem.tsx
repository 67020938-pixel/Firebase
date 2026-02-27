import { useState, useEffect } from 'react';
import { DriveFile } from '../lib/db';
import { FileIcon, ImageIcon, VideoIcon, MusicIcon, FileTextIcon, MoreVertical, Edit2, Trash2, Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';

interface FileItemProps {
  key?: string;
  file: DriveFile;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function FileItem({ file, onSelect, onEdit, onDelete }: FileItemProps) {
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  const isAudio = file.type.startsWith('audio/');
  const isText = file.type.includes('text') || file.type.includes('pdf');

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isImage || isVideo) {
      const url = URL.createObjectURL(file.data);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [file.data, isImage, isVideo]);

  const Icon = isImage ? ImageIcon : isVideo ? VideoIcon : isAudio ? MusicIcon : isText ? FileTextIcon : FileIcon;

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all overflow-hidden flex flex-col h-64">
      <div 
        className="h-32 bg-neutral-100 flex items-center justify-center relative overflow-hidden cursor-pointer"
        onClick={onSelect}
      >
        {previewUrl ? (
          <img 
            src={previewUrl} 
            alt={file.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <Icon className="w-12 h-12 text-neutral-400" />
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg text-neutral-700">
            <Eye className="w-5 h-5" />
          </div>
        </div>
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-medium text-neutral-900 truncate" title={file.name}>
            {file.name}
          </h3>
          <div className="relative group/menu">
            <button className="p-1 -mr-1 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-100 transition-colors">
              <MoreVertical className="w-4 h-4" />
            </button>
            <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-xl shadow-lg border border-neutral-100 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-10 py-1">
              <button 
                onClick={(e) => { e.stopPropagation(); onEdit(); }}
                className="w-full text-left px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" /> Edit
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
        
        <div className="text-xs text-neutral-500 flex items-center gap-2 mb-2">
          <span>{formatSize(file.size)}</span>
          <span>•</span>
          <span>{formatDistanceToNow(file.uploadDate, { addSuffix: true })}</span>
        </div>
        
        {file.notes && (
          <p className="text-sm text-neutral-600 line-clamp-2 mt-auto bg-neutral-50 p-2 rounded-lg border border-neutral-100">
            {file.notes}
          </p>
        )}
      </div>
    </div>
  );
}
