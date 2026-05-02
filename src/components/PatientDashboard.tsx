import React from 'react';
import { motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../contexts/AuthContext';
import { 
  FileUp, 
  History, 
  Share2, 
  User as UserIcon, 
  Mail, 
  MapPin, 
  Droplet,
  CheckCircle2,
  XCircle,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';

export default function PatientDashboard() {
  const { profile, refreshProfile } = useAuth();

  const toggleSharing = async () => {
    if (!profile) return;
    const path = `users/${profile.id}`;
    try {
      await updateDoc(doc(db, 'users', profile.id), {
        isSharingEnabled: !profile.isSharingEnabled
      });
      await refreshProfile();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-6 flex items-center justify-center min-h-[400px] flex-col gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        <p className="text-slate-400 text-sm font-medium">Preparing your vault...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 pb-12">
      <motion.header 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Welcome, {profile.name.split(' ')[0]}</h1>
          <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-tight">Patient UID: {profile.id.substring(0, 8).toUpperCase()}</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="card bg-slate-50 border-slate-100 flex flex-col items-center justify-center py-4">
            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-widest mb-1">Age</span>
            <span className="text-xl font-bold text-slate-800">{profile.age || '--'}</span>
          </div>
          <div className="card bg-slate-50 border-slate-100 flex flex-col items-center justify-center py-4">
            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-widest mb-1">Blood</span>
            <span className="text-xl font-bold text-blue-600">{profile.bloodGroup || '--'}</span>
          </div>
          <div className="card bg-slate-50 border-slate-100 flex flex-col items-center justify-center py-4">
            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-widest mb-1">Gender</span>
            <span className="text-xl font-bold text-slate-800">{profile.gender ? profile.gender[0] : '--'}</span>
          </div>
        </div>
      </motion.header>

      {/* QR Code Section */}
      <motion.section 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative overflow-hidden bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-200"
      >
        <div className="relative z-10 flex flex-col items-center text-center">
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-70 mb-6">Digital Health Key</span>
          <div className="bg-white p-4 rounded-3xl shadow-2xl">
            <QRCodeSVG value={`${window.location.origin}/doctor/patient/${profile.id}`} size={160} />
          </div>
          <p className="mt-6 text-sm font-semibold text-blue-50">Show this to your healthcare provider</p>
        </div>
        {/* Decorative Circle */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-500 rounded-full opacity-30 blur-2xl"></div>
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-white rounded-full opacity-5 blur-2xl"></div>
      </motion.section>

      {/* Privacy Toggle */}
      <div className="card flex items-center justify-between p-5 bg-slate-50 border-slate-100">
        <div>
          <h3 className="font-bold text-sm text-slate-700">Medical Data Sharing</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">
            {profile.isSharingEnabled ? 'Visible to authorized doctors' : 'Locked from external access'}
          </p>
        </div>
        <button 
          onClick={toggleSharing}
          className={`w-14 h-8 rounded-full relative transition-all p-1 flex items-center ${
            profile.isSharingEnabled ? 'bg-blue-600' : 'bg-slate-300'
          }`}
        >
          <motion.div 
            animate={{ x: profile.isSharingEnabled ? 24 : 0 }}
            className="w-6 h-6 bg-white rounded-full shadow-md" 
          />
        </button>
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link to="/patient/upload" className="card group flex flex-col items-center justify-center gap-4 py-8 hover:border-blue-200 hover:shadow-lg transition-all active:scale-95">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:scale-110">
            <FileUp className="h-6 w-6" />
          </div>
          <span className="text-sm font-bold text-slate-700">Upload Record</span>
        </Link>

        <Link to="/patient/timeline" className="card group flex flex-col items-center justify-center gap-4 py-8 hover:border-slate-300 hover:shadow-lg transition-all active:scale-95">
          <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-2xl flex items-center justify-center group-hover:bg-slate-800 group-hover:text-white transition-all transform group-hover:scale-110">
            <History className="h-6 w-6" />
          </div>
          <span className="text-sm font-bold text-slate-700">View History</span>
        </Link>
      </div>
    </div>
  );
}
