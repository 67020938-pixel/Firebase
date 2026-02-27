import { useMemo } from 'react';
import { DriveFile } from '../lib/db';
import { FileItem } from './FileItem';
import { format, isToday, isYesterday } from 'date-fns';

interface FileListProps {
  files: DriveFile[];
  onSelect: (file: DriveFile) => void;
  onEdit: (file: DriveFile) => void;
  onDelete: (id: string) => void;
}

export function FileList({ files, onSelect, onEdit, onDelete }: FileListProps) {
  const groupedFiles: Record<string, DriveFile[]> = useMemo(() => {
    const groups: Record<string, DriveFile[]> = {};
    
    files.forEach(file => {
      const date = new Date(file.uploadDate);
      let groupKey = '';
      
      if (isToday(date)) {
        groupKey = 'Today';
      } else if (isYesterday(date)) {
        groupKey = 'Yesterday';
      } else {
        groupKey = format(date, 'MMMM d, yyyy');
      }
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(file);
    });
    
    return groups;
  }, [files]);

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-neutral-400">
        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" x2="8" y1="13" y2="13" />
            <line x1="16" x2="8" y1="17" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <p className="text-lg font-medium text-neutral-600">No files found</p>
        <p className="text-sm">Upload some files to get started</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {Object.entries(groupedFiles).map(([date, dateFiles]) => (
        <div key={date}>
          <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-4">
            {date}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {dateFiles.map(file => (
              <FileItem 
                key={file.id} 
                file={file} 
                onSelect={() => onSelect(file)}
                onEdit={() => onEdit(file)}
                onDelete={() => onDelete(file.id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
