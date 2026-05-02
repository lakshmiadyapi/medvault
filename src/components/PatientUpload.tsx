import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { FileUp, FileText, Clipboard, X, CheckCircle, UploadCloud } from 'lucide-react';

export default function PatientUpload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setLoading(true);
    try {
      const storageRef = ref(storage, `records/${user.uid}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const fileUrl = await getDownloadURL(snapshot.ref);

      await addDoc(collection(db, 'records'), {
        patientId: user.uid,
        recordType: type,
        fileUrl: fileUrl,
        fileName: file.name,
        createdAt: serverTimestamp(),
      });

      navigate('/patient/timeline');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <FileUploadIcon className="h-6 w-6" />
            </div>
            Upload Record
          </h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Vault Storage</p>
        </div>

        <form onSubmit={handleUpload} className="space-y-8">
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setType('prescription')}
              className={`flex-1 py-3 rounded-xl text-xs font-extrabold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                type === 'prescription' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
              }`}
            >
              <Clipboard className="h-4 w-4" /> Prescription
            </button>
            <button
              type="button"
              onClick={() => setType('report')}
              className={`flex-1 py-3 rounded-xl text-xs font-extrabold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                type === 'report' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
              }`}
            >
              <FileText className="h-4 w-4" /> Report
            </button>
          </div>

          <div 
            className={`border-2 border-dashed rounded-[2rem] p-12 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer relative ${
              file ? 'border-blue-400 bg-blue-50/30' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
            }`}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <input
              id="file-input"
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept="image/*,application/pdf"
            />
            
            {file ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-200">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <p className="text-slate-800 font-bold max-w-[200px] truncate mx-auto">{file.name}</p>
                <p className="text-xs text-blue-600 font-bold uppercase tracking-widest mt-1">Ready for vault</p>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <UploadCloud className="h-8 w-8" />
                </div>
                <p className="text-slate-800 font-bold">PDF or Image</p>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Tap to select</p>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 h-14">Cancel</button>
            <button type="submit" disabled={loading || !file} className="btn-primary flex-[2] h-14 uppercase tracking-widest text-xs">
              {loading ? 'Moving to Vault...' : 'Store Securely'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function FileUploadIcon(props: any) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <path d="M12 12v9" />
      <path d="m16 16-4-4-4 4" />
    </svg>
  );
}
