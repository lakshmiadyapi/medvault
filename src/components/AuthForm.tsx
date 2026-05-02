import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  doc, 
  setDoc, 
  serverTimestamp, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs 
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import { Activity, Mail, Lock, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { login, refreshProfile } = useAuth();

  const handleManualSignUp = async () => {
    // Generate a simple UID for manual bypass
    const manualUid = `MV_${Math.random().toString(36).substr(2, 9)}`;
    
    await setDoc(doc(db, 'users', manualUid), {
      id: manualUid,
      name,
      email,
      password, // Simple persistence for demo purposes
      role,
      onboarded: false,
      isSharingEnabled: true,
      createdAt: serverTimestamp(),
    });

    await login(manualUid);
    navigate('/onboarding');
  };

  const handleManualLogin = async () => {
    const q = query(
      collection(db, 'users'), 
      where('email', '==', email), 
      where('password', '==', password)
    );
    
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data();
      await login(userDoc.id);
      navigate(userData.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
    } else {
      setError('Invalid email or password. Note: Accounts created via Firebase Auth SDK might not work in local manual bypass mode.');
    }
  };

  const handleGoogleSignInSimulation = async () => {
    setLoading(true);
    try {
      // Simulate Google Auth result
      const mockGoogleUid = `G_MV_${Math.random().toString(36).substr(2, 9)}`;
      
      const userDoc = await getDoc(doc(db, 'users', mockGoogleUid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', mockGoogleUid), {
          id: mockGoogleUid,
          name: 'Demo Google User',
          email: 'demo@google.com',
          role: role,
          onboarded: false,
          isSharingEnabled: true,
          createdAt: serverTimestamp(),
        });
        await login(mockGoogleUid);
        navigate('/onboarding');
      }
    } catch (err: any) {
      setError('Google Sign-in Simulation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await handleManualLogin();
      } else {
        await handleManualSignUp();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 p-10 border border-slate-100"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 mb-4">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">MedVault</h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Secure Health Records</p>
        </div>

        <div className="flex bg-slate-100 p-1 border border-slate-200 rounded-2xl mb-8">
          <button
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`flex-1 py-3 rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all ${
              isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`flex-1 py-3 rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all ${
              !isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        {!isLogin && (
          <div className="flex bg-slate-50 border border-slate-200 p-1 rounded-2xl mb-6">
            <button
              onClick={() => setRole('patient')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                role === 'patient' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400'
              }`}
            >
              Patient
            </button>
            <button
              onClick={() => setRole('doctor')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                role === 'doctor' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400'
              }`}
            >
              Doctor
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={!isLogin}
            />
          )}
          <input
            type="email"
            placeholder="Email Address"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="text-red-500 text-xs font-bold bg-red-50 p-4 rounded-2xl border border-red-100 text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-4 h-14"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Authenticating...
              </div>
            ) : (
              isLogin ? 'Sign In to Vault' : 'Create Medical Vault'
            )}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase font-extrabold tracking-widest">
            <span className="px-4 bg-white text-slate-400">or</span>
          </div>
        </div>

        <button
          onClick={handleGoogleSignInSimulation}
          disabled={loading}
          className="w-full h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center gap-3 px-6 font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50 shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              style={{ fill: '#4285F4' }}
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              style={{ fill: '#34A853' }}
            />
            <path
              fill="currentColor"
              d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"
              style={{ fill: '#FBBC05' }}
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              style={{ fill: '#EA4335' }}
            />
          </svg>
          Continue with Google
        </button>
      </motion.div>
    </div>
  );
}
