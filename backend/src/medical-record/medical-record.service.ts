import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecord } from '../entities/medical-record.entity';

@Injectable()
export class MedicalRecordService implements OnModuleInit {
  constructor(
    @InjectRepository(MedicalRecord)
    private medicalRecordRepository: Repository<MedicalRecord>,
  ) {}

  async onModuleInit() {
    await this.seedMedicalRecords();
  }

  private async seedMedicalRecords() {
    // Wait for patients and hospitals to be seeded
    await new Promise(resolve => setTimeout(resolve, 2000));

    const patientRepo = this.medicalRecordRepository.manager.getRepository('Patient');
    const hospitalRepo = this.medicalRecordRepository.manager.getRepository('Hospital');
    
    const chennaiHospital = await hospitalRepo.findOne({ where: { email: 'chennai@pulse.ai' } });
    if (!chennaiHospital) {
      console.warn('Chennai General hospital not found for medical records seeding');
      return;
    }

    const patientEmails = ['john@example.com', 'arun@example.com', 'meera@example.com', 'sanjay@example.com', 'priya@example.com'];
    const sampleData: Record<string, any> = {
      'john@example.com': [
        { date: new Date('2024-02-11'), diagnosis: 'Acute Myocardial Infarction', treatingDoctor: 'Dr. Emily Carter', status: 'Finalized', notes: 'Emergency angioplasty.' },
        { date: new Date('2023-11-05'), diagnosis: 'Type 2 Diabetes Mellitus', treatingDoctor: 'Dr. Rajesh Kumar', status: 'Ongoing', notes: 'Metformin 500mg.' }
      ],
      'arun@example.com': [{ date: new Date(), diagnosis: 'Acute Bronchitis', treatingDoctor: 'Dr. Saravanan', status: 'Completed', notes: 'Nebulization prescribed.' }],
      'meera@example.com': [{ date: new Date(), diagnosis: 'Post-Viral Fatigue', treatingDoctor: 'Dr. Lakshmi', status: 'Completed', notes: 'Vitamin supplements.' }],
      'sanjay@example.com': [{ date: new Date(), diagnosis: 'Hypertension', treatingDoctor: 'Dr. Emily Carter', status: 'Ongoing', notes: 'BP monitoring.' }],
      'priya@example.com': [{ date: new Date(), diagnosis: 'Seasonal Influenza', treatingDoctor: 'Dr. Saravanan', status: 'Completed', notes: 'Rest and hydration.' }]
    };

    console.log('Synchronizing medical records for sample patients...');
    for (const email of patientEmails) {
      const patient = await patientRepo.findOne({ where: { email } });
      if (patient) {
        for (const recordData of sampleData[email]) {
          const exists = await this.medicalRecordRepository.findOne({ 
            where: { patientId: patient.id, diagnosis: recordData.diagnosis } 
          });
          if (!exists) {
            await this.medicalRecordRepository.save({
              ...recordData,
              patientId: patient.id,
              hospitalId: chennaiHospital.id
            });
          }
        }
      }
    }
  }

  async findByPatientId(patientId: string): Promise<MedicalRecord[]> {
    return this.medicalRecordRepository.find({
      where: { patientId },
      order: { date: 'DESC' },
    });
  }

  async findByHospitalId(hospitalId: string): Promise<MedicalRecord[]> {
    return this.medicalRecordRepository.find({
      where: { hospitalId },
      relations: ['patient'],
      order: { date: 'DESC' },
    });
  }

  async create(recordData: Partial<MedicalRecord>): Promise<MedicalRecord> {
    const record = this.medicalRecordRepository.create(recordData);
    return this.medicalRecordRepository.save(record);
  }
}
