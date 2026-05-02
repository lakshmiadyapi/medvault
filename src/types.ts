export type UserRole = 'patient' | 'doctor';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  degree?: string;
  isSharingEnabled?: boolean;
  onboarded: boolean;
  createdAt: any;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  recordType: 'prescription' | 'report';
  fileUrl: string;
  fileName: string;
  createdAt: any;
}
