import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, MedicalRecord } from '../types';
import { motion } from 'motion/react';
import { 
  User as UserIcon, 
  MapPin, 
  Mail, 
  History, 
  FileText, 
  Clipboard, 
  ChevronLeft, 
  ShieldAlert,
  Lock,
  ExternalLink,
  Calendar,
  Droplet
} from 'lucide-react';

import { handleFirestoreError, OperationType } from '../lib/errorUtils';

export default function PatientView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      if (!id) return;
      const patientPath = `users/${id}`;
      try {
        const patientDoc = await getDoc(doc(db, 'users', id));
        if (!patientDoc.exists()) {
          setError('Patient profile not found.');
          setLoading(false);
          return;
        }

        const patientData = patientDoc.data() as UserProfile;
        
        if (!patientData.isSharingEnabled) {
          setPatient(patientData); // Still set patient to show basic info saying "Access Denied"
          setError('privacy_lock');
          setLoading(false);
          return;
        }

        setPatient(patientData);

        // Fetch records if shared
        const recordsPath = 'records';
        try {
          const q = query(
            collection(db, 'records'),
            where('patientId', '==', id),
            orderBy('createdAt', 'desc')
          );
          const recordsSnapshot = await getDocs(q);
          setRecords(recordsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicalRecord)));
        } catch (recordsErr) {
          handleFirestoreError(recordsErr, OperationType.LIST, recordsPath);
        }
        
      } catch (err: any) {
        if (err.message && err.message.includes('authInfo')) {
           // This is already a JSON error thrown by handleFirestoreError from the inner block or we should check if it's permission denied
           throw err;
        }
        // Check for permission denied
        if (err.code === 'permission-denied') {
          handleFirestoreError(err, OperationType.GET, patientPath);
        }
        console.error('Error fetching patient data:', err);
        setError('You do not have permission to view this profile or it does not exist.');
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error === 'privacy_lock' && patient) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center pt-20">
        <div className="mx-auto w-24 h-24 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-6">
          <Lock className="h-12 w-12" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900">Access Denied</h2>
        <p className="text-gray-600 mt-4 text-lg">
          <span className="font-bold">{patient.name}</span> has disabled profile sharing. 
          Please ask the patient to enable "Sharing Access" in their MedVault dashboard.
        </p>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="btn-primary mt-8 inline-flex items-center gap-2"
        >
          <ChevronLeft className="h-5 w-5" /> Back to Dashboard
        </button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center pt-20">
        <div className="mx-auto w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="h-12 w-12" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Error Accessing Records</h2>
        <p className="text-gray-600 mt-2">{error}</p>
        <button onClick={() => navigate('/doctor/dashboard')} className="btn-secondary mt-8">
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!patient) return null;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 pb-20">
      <button 
        onClick={() => navigate('/doctor/dashboard')}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors font-medium"
      >
        <ChevronLeft className="h-5 w-5" /> Back to Dashboard
      </button>

      {/* Patient Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-white"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-50 mb-6">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center font-bold text-3xl shadow-inner border border-blue-200">
              {patient.name[0]}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{patient.name}</h1>
              <p className="text-sm text-gray-500 font-mono">UID: {patient.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             {patient.bloodGroup && (
               <div className="bg-red-50 text-red-600 px-4 py-2 rounded-2xl text-sm font-bold flex items-center gap-2 border border-red-100">
                 <Droplet className="h-4 w-4" /> {patient.bloodGroup}
               </div>
             )}
             <div className="bg-green-50 text-green-600 px-4 py-2 rounded-2xl text-sm font-bold border border-green-100">
               Authenticated Profile
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Age & Gender</p>
            <p className="text-gray-900 font-semibold">{patient.age} years · {patient.gender}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Contact Email</p>
            <p className="text-gray-900 font-semibold">{patient.email}</p>
          </div>
          <div className="space-y-1 md:col-span-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Medical ID</p>
            <p className="text-gray-900 font-semibold flex items-center gap-2">
              Verified Patient <History className="h-3 w-3 text-blue-500" />
            </p>
          </div>
          <div className="space-y-1 sm:col-span-2 md:col-span-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Registered Address</p>
            <p className="text-gray-900 font-semibold">{patient.address}</p>
          </div>
        </div>
      </motion.div>

      {/* Timeline Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-600 text-white rounded-lg">
            <History className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Patient Timeline</h2>
          <div className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold ml-auto">
            {records.length} Documents
          </div>
        </div>

        {records.length === 0 ? (
          <div className="card text-center py-16 bg-gray-50/50 border-dashed">
            <p className="text-gray-500">No medical records available for this patient.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {records.map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group card hover:border-blue-300 transition-all cursor-pointer flex items-center gap-4"
                onClick={() => window.open(record.fileUrl, '_blank')}
              >
                <div className={`p-3 rounded-2xl ${
                  record.recordType === 'prescription' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {record.recordType === 'prescription' ? <Clipboard className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      record.recordType === 'prescription' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                    }`}>
                      {record.recordType}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> 
                      {record.createdAt?.toDate().toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mt-1 group-hover:text-blue-600 transition-colors">
                    {record.fileName}
                  </h3>
                </div>

                <div className="p-2 bg-gray-50 text-gray-400 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <ExternalLink className="h-4 w-4" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
