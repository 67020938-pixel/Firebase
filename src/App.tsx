/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useMemo } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { FileList } from './components/FileList';
import { FileModal } from './components/FileModal';
import { EditModal } from './components/EditModal';
import { Auth } from './components/Auth';
import { DriveFile, getFiles, saveFile, deleteFile, updateFileMetadata } from './lib/db';
import { isToday, isThisWeek, isThisMonth } from 'date-fns';
import { auth } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [selectedFile, setSelectedFile] = useState<DriveFile | null>(null);
  const [editingFile, setEditingFile] = useState<DriveFile | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.emailVerified) {
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      loadFiles();
    }
  }, [user]);

  const loadFiles = async () => {
    try {
      const loadedFiles = await getFiles();
      setFiles(loadedFiles.sort((a, b) => b.uploadDate - a.uploadDate));
    } catch (error) {
      console.error('Failed to load files:', error);
    }
  };

  const handleUpload = async (newFiles: File[]) => {
    let lastUploadedFile: DriveFile | null = null;
    for (const file of newFiles) {
      const driveFile: DriveFile = {
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        uploadDate: Date.now(),
        notes: '',
        data: file,
      };
      await saveFile(driveFile);
      lastUploadedFile = driveFile;
    }
    await loadFiles();
    if (newFiles.length === 1 && lastUploadedFile) {
      setEditingFile(lastUploadedFile);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteFile(id);
    await loadFiles();
    if (selectedFile?.id === id) setSelectedFile(null);
    if (editingFile?.id === id) setEditingFile(null);
  };

  const handleUpdate = async (id: string, updates: Partial<DriveFile>) => {
    await updateFileMetadata(id, updates);
    await loadFiles();
    if (selectedFile?.id === id) {
      setSelectedFile(prev => prev ? { ...prev, ...updates } : null);
    }
    setEditingFile(null);
  };

  const filteredFiles = useMemo(() => {
    return files.filter(file => {
      // Search
      if (searchQuery && !file.name.toLowerCase().includes(searchQuery.toLowerCase()) && !file.notes.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      
      // Type filter
      if (filterType !== 'all') {
        if (filterType === 'image' && !file.type.startsWith('image/')) return false;
        if (filterType === 'video' && !file.type.startsWith('video/')) return false;
        if (filterType === 'document' && !file.type.includes('pdf') && !file.type.includes('document') && !file.type.includes('text')) return false;
        if (filterType === 'audio' && !file.type.startsWith('audio/')) return false;
      }

      // Date filter
      if (filterDate !== 'all') {
        const date = new Date(file.uploadDate);
        if (filterDate === 'today' && !isToday(date)) return false;
        if (filterDate === 'this_week' && !isThisWeek(date)) return false;
        if (filterDate === 'this_month' && !isThisMonth(date)) return false;
      }

      return true;
    });
  }, [files, searchQuery, filterType, filterDate]);

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans flex flex-col">
      <Header 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filterType={filterType}
        setFilterType={setFilterType}
        filterDate={filterDate}
        setFilterDate={setFilterDate}
        user={user}
      />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
        <UploadZone onUpload={handleUpload} />
        
        <FileList 
          files={filteredFiles} 
          onSelect={setSelectedFile}
          onEdit={setEditingFile}
          onDelete={handleDelete}
        />
      </main>

      {selectedFile && (
        <FileModal 
          file={selectedFile} 
          onClose={() => setSelectedFile(null)} 
        />
      )}

      {editingFile && (
        <EditModal 
          file={editingFile} 
          onClose={() => setEditingFile(null)}
          onSave={(updates) => handleUpdate(editingFile.id, updates)}
        />
      )}
    </div>
  );
}
