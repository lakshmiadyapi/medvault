import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { MedicalRecord } from '../types';
import { motion } from 'motion/react';
import { 
  FileText, 
  Clipboard, 
  ChevronRight, 
  Calendar,
  ExternalLink,
  History,
  Search,
  Filter
} from 'lucide-react';

import { handleFirestoreError, OperationType } from '../lib/errorUtils';

export default function PatientTimeline() {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecords = async () => {
      if (!user) return;
      const path = 'records';
      try {
        const q = query(
          collection(db, 'records'),
          where('patientId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicalRecord));
        setRecords(docs);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center">
              <History className="h-6 w-6" />
            </div>
            Medical History
          </h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Timeline of Records</p>
        </div>
      </header>

      {records.length === 0 ? (
        <div className="card text-center py-20 bg-slate-50 border-dashed border-slate-200">
          <div className="mx-auto w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 text-slate-200 shadow-sm">
            <History className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No records found</h3>
          <p className="text-slate-400 text-sm mt-1">Your vault is currently empty.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record, index) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group card hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1 transition-all cursor-pointer p-6 flex items-center gap-5"
              onClick={() => window.open(record.fileUrl, '_blank')}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${
                record.recordType === 'prescription' ? 'bg-amber-50 text-amber-500' : 'bg-blue-50 text-blue-500'
              }`}>
                {record.recordType === 'prescription' ? <Clipboard className="h-7 w-7" /> : <FileText className="h-7 w-7" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className={`text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md border ${
                    record.recordType === 'prescription' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                  }`}>
                    {record.recordType}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-tight">
                    <Calendar className="h-3 w-3" /> 
                    {record.createdAt?.toDate().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 truncate group-hover:text-blue-600 transition-colors">
                  {record.fileName}
                </h3>
              </div>

              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-50 text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <ChevronRight className="h-5 w-5" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
