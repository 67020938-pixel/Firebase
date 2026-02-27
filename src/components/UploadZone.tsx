import React, { useState, useCallback, useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '../lib/utils';

interface UploadZoneProps {
  onUpload: (files: File[]) => void;
}

export function UploadZone({ onUpload }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUpload(Array.from(e.dataTransfer.files));
    }
  }, [onUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(Array.from(e.target.files));
    }
  }, [onUpload]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={cn(
        "w-full rounded-2xl border-2 border-dashed transition-all duration-200 ease-in-out cursor-pointer flex flex-col items-center justify-center p-12",
        isDragging 
          ? "border-emerald-500 bg-emerald-50/50" 
          : "border-neutral-200 bg-white hover:border-emerald-400 hover:bg-neutral-50"
      )}
    >
      <input 
        type="file" 
        multiple 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileInput}
      />
      <div className={cn(
        "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors",
        isDragging ? "bg-emerald-100 text-emerald-600" : "bg-neutral-100 text-neutral-500"
      )}>
        <UploadCloud className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-neutral-900 mb-1">
        Click to upload or drag and drop
      </h3>
      <p className="text-sm text-neutral-500">
        SVG, PNG, JPG, PDF, or any other file type
      </p>
    </div>
  );
}
