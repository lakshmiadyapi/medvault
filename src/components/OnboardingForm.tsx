import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { ClipboardList, MapPin, User as UserIcon, GraduationCap, ChevronRight } from 'lucide-react';

export default function OnboardingForm() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    gender: 'Male',
    bloodGroup: 'A+',
    address: '',
    degree: '',
  });

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 flex-col gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-slate-500 font-medium">Loading profile details...</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updateData: any = {
        onboarded: true,
        address: formData.address,
      };

      if (profile.role === 'patient') {
        updateData.age = parseInt(formData.age);
        updateData.gender = formData.gender;
        updateData.bloodGroup = formData.bloodGroup;
      } else {
        updateData.degree = formData.degree;
      }

      await updateDoc(doc(db, 'users', user!.uid), updateData);
      await refreshProfile();
      navigate(profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
    } catch (error) {
      console.error('Onboarding update error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-white rounded-3xl shadow-xl p-8"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ClipboardList className="text-blue-600" />
            Complete Your Profile
          </h2>
          <p className="text-gray-500 mt-2">
            Welcome, {profile.name}! Please provide some additional details to get started.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {profile.role === 'patient' ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                    <input
                      type="number"
                      name="age"
                      required
                      placeholder="e.g. 25"
                      className="input-field"
                      onChange={handleChange}
                      value={formData.age}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                    <select
                      name="gender"
                      className="input-field"
                      onChange={handleChange}
                      value={formData.gender}
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                  <select
                    name="bloodGroup"
                    className="input-field"
                    onChange={handleChange}
                    value={formData.bloodGroup}
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" /> Degree / Specialization
                </label>
                <input
                  type="text"
                  name="degree"
                  required
                  placeholder="e.g. MD Cardiology"
                  className="input-field"
                  onChange={handleChange}
                  value={formData.degree}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Address
              </label>
              <textarea
                name="address"
                required
                rows={3}
                placeholder="Residential or Clinic Address"
                className="input-field resize-none"
                onChange={handleChange}
                value={formData.address}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? 'Saving...' : (
              <>Finish Setup <ChevronRight className="h-4 w-4" /></>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
