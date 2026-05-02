import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import AuthForm from './components/AuthForm';
import OnboardingForm from './components/OnboardingForm';
import ProtectedRoute from './components/ProtectedRoute';
import PatientDashboard from './components/PatientDashboard';
import PatientUpload from './components/PatientUpload';
import PatientTimeline from './components/PatientTimeline';
import DoctorDashboard from './components/DoctorDashboard';
import PatientView from './components/PatientView';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<AuthForm />} />
              
              {/* Protected Shared Routes */}
              <Route 
                path="/onboarding" 
                element={
                  <ProtectedRoute>
                    <OnboardingForm />
                  </ProtectedRoute>
                } 
              />

              {/* Patient Routes */}
              <Route 
                path="/patient/dashboard" 
                element={
                  <ProtectedRoute allowedRole="patient">
                    <PatientDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/patient/upload" 
                element={
                  <ProtectedRoute allowedRole="patient">
                    <PatientUpload />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/patient/timeline" 
                element={
                  <ProtectedRoute allowedRole="patient">
                    <PatientTimeline />
                  </ProtectedRoute>
                } 
              />

              {/* Doctor Routes */}
              <Route 
                path="/doctor/dashboard" 
                element={
                  <ProtectedRoute allowedRole="doctor">
                    <DoctorDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/doctor/patient/:id" 
                element={
                  <ProtectedRoute allowedRole="doctor">
                    <PatientView />
                  </ProtectedRoute>
                } 
              />

              {/* Default Redirects */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
