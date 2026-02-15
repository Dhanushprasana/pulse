import type {
  Patient,
  Hospital,
  TriageRecord,
  Transfer,
  MedicalRecord,
} from '../types';
import {
  Priority,
  TriageStatus,
  TransferStatus,
  Gender,
  Department,
} from '../types';

// Mock Patients
export const mockPatients: Patient[] = [
  {
    id: 'p1',
    name: 'John Doe',
    email: 'john.doe@email.com',
    dob: '1985-03-15',
    gender: Gender.MALE,
    phone: '+1-555-0101',
    address: '123 Main St, Springfield, IL 62701',
    insuranceProvider: 'Blue Cross',
    policyNumber: 'BC123456',
    emergencyContact: {
      name: 'Jane Doe',
      phone: '+1-555-0102',
      relationship: 'Spouse',
    },
    medicalHistory: ['Hypertension', 'Type 2 Diabetes'],
    allergies: ['Penicillin'],
    currentMedications: ['Metformin', 'Lisinopril'],
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'p2',
    name: 'Sarah Smith',
    email: 'sarah.smith@email.com',
    dob: '1992-07-22',
    gender: Gender.FEMALE,
    phone: '+1-555-0201',
    address: '456 Oak Ave, Springfield, IL 62702',
    insuranceProvider: 'Aetna',
    policyNumber: 'AE789012',
    emergencyContact: {
      name: 'Mike Smith',
      phone: '+1-555-0202',
      relationship: 'Brother',
    },
    medicalHistory: ['Asthma'],
    allergies: ['Latex', 'Shellfish'],
    currentMedications: ['Albuterol Inhaler'],
    createdAt: '2024-02-01T14:30:00Z',
  },
  {
    id: 'p3',
    name: 'Mike Johnson',
    email: 'mike.j@email.com',
    dob: '2000-11-10',
    gender: Gender.MALE,
    phone: '+1-555-0301',
    address: '789 Pine Rd, Springfield, IL 62703',
    medicalHistory: [],
    allergies: [],
    currentMedications: [],
    createdAt: '2024-02-10T09:15:00Z',
  },
];

// Mock Hospitals
export const mockHospitals: Hospital[] = [
  {
    id: 'h1',
    name: 'City General Hospital',
    email: 'info@citygeneral.com',
    location: 'Springfield, IL',
    address: '100 Hospital Drive, Springfield, IL 62704',
    phone: '+1-555-1000',
    type: 'General',
    availableBeds: 45,
    totalBeds: 200,
    specialties: [Department.EMERGENCY, Department.CARDIOLOGY, Department.GENERAL, Department.SURGERY],
    rating: 4.5,
    distance: '2.5 km',
    waitTime: '15 mins',
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400',
    createdAt: '2020-01-01T00:00:00Z',
  },
  {
    id: 'h2',
    name: "St. Mary's Medical Center",
    email: 'contact@stmarys.com',
    location: 'Springfield, IL',
    address: '250 Medical Plaza, Springfield, IL 62705',
    phone: '+1-555-2000',
    type: 'Specialty',
    availableBeds: 22,
    totalBeds: 150,
    specialties: [Department.NEUROLOGY, Department.ORTHOPEDICS, Department.CARDIOLOGY],
    rating: 4.8,
    distance: '5.1 km',
    waitTime: '45 mins',
    imageUrl: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=400',
    createdAt: '2018-06-15T00:00:00Z',
  },
  {
    id: 'h3',
    name: 'Community Health Clinic',
    email: 'info@communityclinic.com',
    location: 'Springfield, IL',
    address: '50 Community Way, Springfield, IL 62706',
    phone: '+1-555-3000',
    type: 'Clinic',
    availableBeds: 5,
    totalBeds: 30,
    specialties: [Department.GENERAL, Department.PEDIATRICS],
    rating: 4.2,
    distance: '1.2 km',
    waitTime: '1 hr 30 mins',
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400',
    createdAt: '2021-03-20T00:00:00Z',
  },
  {
    id: 'h4',
    name: 'Springfield Children\'s Hospital',
    email: 'info@springfieldkids.com',
    location: 'Springfield, IL',
    address: '300 Kids Lane, Springfield, IL 62707',
    phone: '+1-555-4000',
    type: 'Specialty',
    availableBeds: 18,
    totalBeds: 80,
    specialties: [Department.PEDIATRICS, Department.EMERGENCY],
    rating: 4.9,
    distance: '3.8 km',
    waitTime: '30 mins',
    imageUrl: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=400',
    createdAt: '2019-09-10T00:00:00Z',
  },
];

// Mock Triage Records
export const mockTriageRecords: TriageRecord[] = [
  {
    id: 't1',
    patientId: 'p1',
    patient: mockPatients[0],
    hospitalId: 'h1',
    hospital: mockHospitals[0],
    symptoms: ['Chest pain', 'Shortness of breath', 'Sweating'],
    chiefComplaint: 'Severe chest pain radiating to left arm',
    priority: Priority.EMERGENCY,
    status: TriageStatus.IN_PROGRESS,
    department: Department.CARDIOLOGY,
    vitalSigns: {
      temperature: 98.6,
      bloodPressure: '145/95',
      heartRate: 105,
      respiratoryRate: 22,
      oxygenSaturation: 94,
    },
    aiAnalysis: {
      severity: 'High',
      recommendation: 'Immediate cardiac evaluation required. Possible acute coronary syndrome.',
      possibleConditions: ['Acute Myocardial Infarction', 'Unstable Angina', 'Pulmonary Embolism'],
    },
    notes: 'Patient arrived via ambulance. ECG ordered.',
    createdAt: '2024-02-14T08:30:00Z',
    updatedAt: '2024-02-14T08:45:00Z',
  },
  {
    id: 't2',
    patientId: 'p2',
    patient: mockPatients[1],
    hospitalId: 'h1',
    hospital: mockHospitals[0],
    symptoms: ['Severe headache', 'Nausea', 'Sensitivity to light'],
    chiefComplaint: 'Migraine with aura',
    priority: Priority.URGENT,
    status: TriageStatus.PENDING,
    department: Department.NEUROLOGY,
    vitalSigns: {
      temperature: 98.2,
      bloodPressure: '120/80',
      heartRate: 78,
      respiratoryRate: 16,
      oxygenSaturation: 98,
    },
    aiAnalysis: {
      severity: 'Moderate',
      recommendation: 'Neurological consultation recommended. Migraine management protocol.',
      possibleConditions: ['Migraine with Aura', 'Tension Headache', 'Cluster Headache'],
    },
    createdAt: '2024-02-14T09:15:00Z',
    updatedAt: '2024-02-14T09:15:00Z',
  },
  {
    id: 't3',
    patientId: 'p3',
    patient: mockPatients[2],
    hospitalId: 'h3',
    hospital: mockHospitals[2],
    symptoms: ['Minor laceration', 'Bleeding'],
    chiefComplaint: 'Cut on hand from kitchen accident',
    priority: Priority.NON_URGENT,
    status: TriageStatus.COMPLETED,
    department: Department.GENERAL,
    vitalSigns: {
      temperature: 98.4,
      bloodPressure: '118/75',
      heartRate: 72,
      respiratoryRate: 14,
      oxygenSaturation: 99,
    },
    aiAnalysis: {
      severity: 'Low',
      recommendation: 'Wound care and possible sutures. Tetanus status check.',
      possibleConditions: ['Simple Laceration'],
    },
    notes: '3 sutures applied. Tetanus booster given.',
    createdAt: '2024-02-13T14:20:00Z',
    updatedAt: '2024-02-13T15:00:00Z',
  },
];

// Mock Transfers
export const mockTransfers: Transfer[] = [
  {
    id: 'tr1',
    patientId: 'p1',
    patient: mockPatients[0],
    fromHospitalId: 'h3',
    fromHospital: mockHospitals[2],
    toHospitalId: 'h1',
    toHospital: mockHospitals[0],
    reason: 'Requires cardiac catheterization lab - not available at current facility',
    status: TransferStatus.APPROVED,
    requestedBy: 'Dr. Smith',
    requestedAt: '2024-02-14T07:00:00Z',
    respondedAt: '2024-02-14T07:15:00Z',
    urgency: Priority.EMERGENCY,
    notes: 'Ambulance dispatched. ETA 20 minutes.',
  },
  {
    id: 'tr2',
    patientId: 'p2',
    patient: mockPatients[1],
    fromHospitalId: 'h1',
    fromHospital: mockHospitals[0],
    toHospitalId: 'h2',
    toHospital: mockHospitals[1],
    reason: 'Specialist neurologist consultation needed',
    status: TransferStatus.PENDING,
    requestedBy: 'Dr. Johnson',
    requestedAt: '2024-02-14T10:00:00Z',
    urgency: Priority.URGENT,
  },
];

// Mock Medical Records
export const mockMedicalRecords: MedicalRecord[] = [
  {
    id: 'mr1',
    patientId: 'p1',
    triageId: 't1',
    date: '2024-02-14',
    diagnosis: 'Acute Myocardial Infarction (Heart Attack)',
    treatment: 'Emergency PCI (Percutaneous Coronary Intervention)',
    medications: ['Aspirin', 'Clopidogrel', 'Atorvastatin', 'Metoprolol'],
    labResults: [
      {
        test: 'Troponin I',
        result: '15.2 ng/mL',
        normalRange: '< 0.04 ng/mL',
        date: '2024-02-14T08:45:00Z',
      },
      {
        test: 'CK-MB',
        result: '45 U/L',
        normalRange: '< 25 U/L',
        date: '2024-02-14T08:45:00Z',
      },
    ],
    notes: 'Patient underwent successful PCI with stent placement in LAD. Stable post-procedure.',
    doctor: 'Dr. Emily Carter, MD (Cardiology)',
  },
  {
    id: 'mr2',
    patientId: 'p3',
    triageId: 't3',
    date: '2024-02-13',
    diagnosis: 'Laceration of right hand',
    treatment: 'Wound irrigation, 3 sutures, tetanus booster',
    medications: ['Ibuprofen 400mg PRN', 'Topical antibiotic ointment'],
    notes: 'Follow-up in 7-10 days for suture removal. Keep wound clean and dry.',
    doctor: 'Dr. Michael Lee, MD (General Practice)',
  },
];

// Mock Service Functions (simulating API calls)
export const mockServices = {
  // Patient Services
  getPatients: async (): Promise<Patient[]> => {
    await delay(500);
    return mockPatients;
  },

  getPatientById: async (id: string): Promise<Patient | undefined> => {
    await delay(300);
    return mockPatients.find((p) => p.id === id);
  },

  // Hospital Services
  getHospitals: async (): Promise<Hospital[]> => {
    await delay(600);
    return mockHospitals;
  },

  getHospitalById: async (id: string): Promise<Hospital | undefined> => {
    await delay(300);
    return mockHospitals.find((h) => h.id === id);
  },

  // Triage Services
  getTriageRecords: async (hospitalId?: string): Promise<TriageRecord[]> => {
    await delay(500);
    if (hospitalId) {
      return mockTriageRecords.filter((t) => t.hospitalId === hospitalId);
    }
    return mockTriageRecords;
  },

  getPatientTriageHistory: async (patientId: string): Promise<TriageRecord[]> => {
    await delay(400);
    return mockTriageRecords.filter((t) => t.patientId === patientId);
  },

  analyzeSymptoms: async (symptoms: string[]): Promise<{
    priority: Priority;
    department: Department;
    severity: string;
    recommendation: string;
    possibleConditions: string[];
  }> => {
    await delay(1500); // Simulate AI processing time

    // Simple keyword-based analysis
    const symptomsLower = symptoms.map((s) => s.toLowerCase()).join(' ');
    
    const highPriorityKeywords = ['chest pain', 'difficulty breathing', 'unconscious', 'severe bleeding', 'stroke'];
    const mediumPriorityKeywords = ['fever', 'severe headache', 'vomiting', 'abdominal pain'];

    let priority: Priority = Priority.NON_URGENT;
    let department: Department = Department.GENERAL;
    let severity = 'Low';
    let recommendation = 'Visit a general practitioner for evaluation.';
    let possibleConditions: string[] = ['Minor ailment'];

    if (highPriorityKeywords.some((k) => symptomsLower.includes(k))) {
      priority = Priority.EMERGENCY;
      severity = 'High';
      recommendation = 'Seek immediate emergency care. Call 911 if symptoms worsen.';
      
      if (symptomsLower.includes('chest pain')) {
        department = Department.CARDIOLOGY;
        possibleConditions = ['Acute Coronary Syndrome', 'Angina', 'Pulmonary Embolism'];
      } else if (symptomsLower.includes('difficulty breathing')) {
        department = Department.EMERGENCY;
        possibleConditions = ['Respiratory Distress', 'Asthma Attack', 'Pneumonia'];
      }
    } else if (mediumPriorityKeywords.some((k) => symptomsLower.includes(k))) {
      priority = Priority.URGENT;
      severity = 'Moderate';
      recommendation = 'Schedule an appointment with a specialist soon.';
      
      if (symptomsLower.includes('headache')) {
        department = Department.NEUROLOGY;
        possibleConditions = ['Migraine', 'Tension Headache', 'Cluster Headache'];
      } else if (symptomsLower.includes('fever')) {
        department = Department.INTERNAL_MEDICINE;
        possibleConditions = ['Viral Infection', 'Bacterial Infection', 'Flu'];
      }
    }

    return { priority, department, severity, recommendation, possibleConditions };
  },

  createTriageRecord: async (data: Partial<TriageRecord>): Promise<TriageRecord> => {
    await delay(400);
    const newRecord: TriageRecord = {
      id: `t${mockTriageRecords.length + 1}`,
      patientId: data.patientId || '',
      symptoms: data.symptoms || [],
      chiefComplaint: data.chiefComplaint || '',
      priority: data.priority || Priority.URGENT,
      status: TriageStatus.PENDING,
      department: data.department || Department.GENERAL,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data,
    };
    mockTriageRecords.push(newRecord);
    return newRecord;
  },

  // Transfer Services
  getTransfers: async (hospitalId?: string): Promise<Transfer[]> => {
    await delay(500);
    if (hospitalId) {
      return mockTransfers.filter(
        (t) => t.fromHospitalId === hospitalId || t.toHospitalId === hospitalId
      );
    }
    return mockTransfers;
  },

  createTransfer: async (data: Partial<Transfer>): Promise<Transfer> => {
    await delay(400);
    const newTransfer: Transfer = {
      id: `tr${mockTransfers.length + 1}`,
      patientId: data.patientId || '',
      fromHospitalId: data.fromHospitalId || '',
      toHospitalId: data.toHospitalId || '',
      reason: data.reason || '',
      status: TransferStatus.PENDING,
      requestedBy: data.requestedBy || 'Unknown',
      requestedAt: new Date().toISOString(),
      urgency: data.urgency || Priority.URGENT,
      ...data,
    };
    mockTransfers.push(newTransfer);
    return newTransfer;
  },

  // Medical Records
  getMedicalRecords: async (patientId: string): Promise<MedicalRecord[]> => {
    await delay(500);
    return mockMedicalRecords.filter((r) => r.patientId === patientId);
  },
};

// Helper function to simulate network delay
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
