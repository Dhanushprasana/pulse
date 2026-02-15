// Type Definitions for Pulse Healthcare Platform

export const Priority = {
  RESUSCITATION: 'Resuscitation (Immediate)',
  EMERGENCY: 'Emergency (10 mins)',
  URGENT: 'Urgent (30-60 mins)',
  SEMI_URGENT: 'Semi-Urgent (60-120 mins)',
  NON_URGENT: 'Non-Urgent (120-240 mins)',
} as const;
export type Priority = typeof Priority[keyof typeof Priority];

export const TriageStatus = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  ATTENDED: 'Attended',
  COMPLETED: 'Completed',
} as const;
export type TriageStatus = typeof TriageStatus[keyof typeof TriageStatus];

export const TransferStatus = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  IN_TRANSIT: 'In Transit',
  COMPLETED: 'Completed',
} as const;
export type TransferStatus = typeof TransferStatus[keyof typeof TransferStatus];

export const Gender = {
  MALE: 'Male',
  FEMALE: 'Female',
  OTHER: 'Other',
} as const;
export type Gender = typeof Gender[keyof typeof Gender];

export const Department = {
  EMERGENCY: 'Emergency',
  CARDIOLOGY: 'Cardiology',
  NEUROLOGY: 'Neurology',
  ORTHOPEDICS: 'Orthopedics',
  PEDIATRICS: 'Pediatrics',
  GENERAL: 'General Medicine',
  INTERNAL_MEDICINE: 'Internal Medicine',
  SURGERY: 'Surgery',
} as const;
export type Department = typeof Department[keyof typeof Department];

export interface Patient {
  id: string;
  name: string;
  email: string;
  dob: string;
  gender: Gender;
  districtId?: string;
  phone?: string;
  address?: string;
  insuranceProvider?: string;
  policyNumber?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  medicalHistory?: string[];
  allergies?: string[];
  currentMedications?: string[];
  createdAt: string;
}

export interface Hospital {
  id: string;
  name: string;
  email: string;
  location: string;
  address: string;
  phone: string;
  type: string;
  availableBeds: number;
  totalBeds: number;
  specialties: Department[];
  rating: number;
  distance?: string;
  waitTime?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface TriageRecord {
  id: string;
  patientId: string;
  patient?: Patient;
  hospitalId?: string;
  hospital?: Hospital;
  symptoms: string[];
  chiefComplaint: string;
  priority: Priority;
  status: TriageStatus;
  department: Department;
  vitalSigns?: {
    temperature?: number;
    bloodPressure?: string;
    heartRate?: number;
    respiratoryRate?: number;
    oxygenSaturation?: number;
  };
  notes?: string;
  aiAnalysis?: {
    severity: string;
    recommendation: string;
    possibleConditions: string[];
  };
  climateJustification?: string;
  climateScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Transfer {
  id: string;
  patientId: string;
  patient?: Patient;
  fromHospitalId: string;
  fromHospital?: Hospital;
  toHospitalId: string;
  toHospital?: Hospital;
  reason: string;
  status: TransferStatus;
  requestedBy: string;
  requestedAt: string;
  respondedAt?: string;
  notes?: string;
  urgency: Priority;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  triageId: string;
  date: string;
  diagnosis: string;
  treatment: string;
  medications: string[];
  labResults?: {
    test: string;
    result: string;
    normalRange: string;
    date: string;
  }[];
  notes: string;
  doctor: string;
}

// Form Types
export interface SymptomAnalysisRequest {
  symptoms: string[];
  severity: 'Mild' | 'Moderate' | 'Severe';
  duration: string;
  bodyPart?: string;
}

export interface PatientRegistrationForm {
  // Personal Info
  firstName: string;
  lastName: string;
  email: string;
  dob: string;
  gender: Gender;
  phone: string;
  address: string;
  
  // Medical Info
  chiefComplaint: string;
  symptoms: string[];
  medicalHistory: string[];
  allergies: string[];
  currentMedications: string[];
  
  // Insurance
  insuranceProvider?: string;
  policyNumber?: string;
  
  // Emergency Contact
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
}

export interface TransferRequest {
  patientId: string;
  toHospitalId: string;
  reason: string;
  urgency: Priority;
  notes?: string;
}
