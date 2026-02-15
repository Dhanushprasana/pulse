import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../entities/patient.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PatientService implements OnModuleInit {
  constructor(
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
  ) {}

  async onModuleInit() {
    await this.seedPatients();
  }

  private async seedPatients() {
    const samplePatients = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        dob: new Date('1990-05-15'),
        gender: 'Male',
        districtId: 'chennai',
        medicalHistory: 'History of chronic asthma and occasional shortness of breath.',
        allergies: 'Peanuts',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        dob: new Date('1985-11-20'),
        gender: 'Female',
        districtId: 'coimbatore',
        medicalHistory: 'Seasonal allergies and mild hypertension.',
        allergies: 'Pollen',
      },
      {
        name: 'Arun Kumar',
        email: 'arun@example.com',
        password: 'password123',
        dob: new Date('1992-08-25'),
        gender: 'Male',
        districtId: 'chennai',
        medicalHistory: 'Frequent dry cough and mild fever during monsoon.',
      },
      {
        name: 'Meera Reddy',
        email: 'meera@example.com',
        password: 'password123',
        dob: new Date('1998-12-12'),
        gender: 'Female',
        districtId: 'chennai',
        medicalHistory: 'Post-viral fatigue and occasional chest tightness.',
      },
      {
        name: 'Sanjay Gupta',
        email: 'sanjay@example.com',
        password: 'password123',
        dob: new Date('1979-04-05'),
        gender: 'Male',
        districtId: 'chennai',
        medicalHistory: 'Type 2 diabetes and obesity.',
      },
      {
        name: 'Priya Sharma',
        email: 'priya@example.com',
        password: 'password123',
        dob: new Date('1989-10-30'),
        gender: 'Female',
        districtId: 'chennai',
        medicalHistory: 'Severe headaches and sensitivity to heat.',
      },
    ];

    const hospitalRepo = this.patientRepository.manager.getRepository('Hospital');
    const chennaiHospital = await hospitalRepo.findOne({ where: { name: 'Chennai General' } });
    const coimbatoreHospital = await hospitalRepo.findOne({ where: { name: 'Coimbatore General' } });

    for (const data of samplePatients) {
      let patient = await this.patientRepository.findOne({ where: { email: data.email } });
      const hospitalId = data.districtId === 'chennai' ? chennaiHospital?.id : (data.districtId === 'coimbatore' ? coimbatoreHospital?.id : undefined);

      if (!patient) {
        console.log(`Seeding sample patient: ${data.name}`);
        const hashedPassword = await bcrypt.hash(data.password, 10);
        await this.patientRepository.save({
          ...data,
          password: hashedPassword,
          hospitalId,
        });
      } else {
        // Update existing patients if they lack hospitalId or medicalHistory
        let changed = false;
        if (!patient.hospitalId && hospitalId) {
            patient.hospitalId = hospitalId;
            changed = true;
        }
        if (!patient.medicalHistory && data.medicalHistory) {
            patient.medicalHistory = data.medicalHistory;
            changed = true;
        }
        if (changed) {
            console.log(`Updating existing patient: ${patient.name}`);
            await this.patientRepository.save(patient);
        }
      }
    }
  }

  async create(patientData: Partial<Patient>): Promise<Patient> {
    const password = patientData.password || 'PulsePatient123';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    try {
      const patient = this.patientRepository.create({
        ...patientData,
        password: hashedPassword,
      });
      return await this.patientRepository.save(patient);
    } catch (error) {
      if (error.code === '23505') { // Unique violation
        throw new Error('Email already in use');
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<Patient | null> {
    return this.patientRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<Patient | null> {
    return this.patientRepository.findOne({ where: { id } });
  }

  async validatePassword(patient: Patient, password: string): Promise<boolean> {
    return bcrypt.compare(password, patient.password);
  }

  async validateCredentials(email: string, password: string): Promise<Patient | null> {
    const patient = await this.findByEmail(email);
    if (!patient) {
      return null;
    }
    const isValid = await this.validatePassword(patient, password);
    return isValid ? patient : null;
  }
}
