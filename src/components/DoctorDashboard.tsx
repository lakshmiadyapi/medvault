import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, User as UserIcon, QrCode, ClipboardList, Activity, ArrowRight } from 'lucide-react';

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Physician Portal</h1>
          <p className="text-slate-400 text-sm mt-1 uppercase tracking-widest font-extrabold">Professional Dashboard</p>
        </div>
        <div className="px-5 py-2 bg-slate-900 rounded-full text-white font-bold text-xs flex items-center gap-2 shadow-xl shadow-slate-200">
          <Activity className="h-4 w-4 text-blue-400" /> MedVault Verified
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="md:col-span-2 card bg-blue-600 border-none text-white shadow-2xl shadow-blue-100 overflow-hidden relative"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-blue-400/30 rounded-lg flex items-center justify-center">
                <Search className="h-4 w-4" />
              </div>
              <h3 className="text-xl font-bold">Patient Lookup</h3>
            </div>
            <p className="text-blue-100 text-sm mb-8">Access clinical records via Patient UID or QR Scan</p>
            
            <form onSubmit={handleSearch} className="space-y-4">
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Enter Patient UID"
                className="w-full bg-white/10 border border-white/20 px-6 py-4 rounded-2xl placeholder-blue-200 text-white focus:outline-none focus:ring-4 focus:ring-white/10 transition-all font-mono text-lg"
              />
              <button 
                type="submit"
                disabled={!patientId.trim()}
                className="w-full bg-white text-blue-600 py-4 rounded-2xl font-bold shadow-xl hover:bg-slate-50 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                View Medical Profile <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          </div>

          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <QrCode className="w-32 h-32" />
          </div>
        </motion.div>

        <div className="space-y-4">
          <div className="card bg-white border-slate-100">
            <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center mb-4">
              <ClipboardList className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Privacy Standards</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Records are only visible when patients explicitly enable sharing. Data remains encrypted at rest.
            </p>
          </div>

          <div className="card bg-slate-900 border-none text-white">
            <h4 className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 mb-2">System Status</h4>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold">HIPAA Compliant Vault</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
