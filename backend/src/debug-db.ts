import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Patient } from './entities/patient.entity';
import { Hospital } from './entities/hospital.entity';
import { TriageRecord } from './entities/triage.entity';
import { Repository } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const patientRepo = app.get<Repository<Patient>>(getRepositoryToken(Patient));
  const hospitalRepo = app.get<Repository<Hospital>>(getRepositoryToken(Hospital));
  const triageRepo = app.get<Repository<TriageRecord>>(getRepositoryToken(TriageRecord));

  const patients = await patientRepo.find();
  const hospitals = await hospitalRepo.find();
  
  console.log(`Total Patients: ${patients.length}`);
  console.log(`Total Hospitals: ${hospitals.length}`);

  for (const h of hospitals) {
    const assignedPatients = patients.filter(p => p.hospitalId === h.id);
    console.log(`Hospital: ${h.name} (${h.id}) - Assigned Patients: ${assignedPatients.length}`);
    for (const p of assignedPatients) {
        console.log(`  - Patient: ${p.name} (${p.id})`);
    }
  }

  await app.close();
}

bootstrap();
