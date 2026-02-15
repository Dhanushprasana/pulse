import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TriageRecord } from '../entities/triage.entity';
import { TriageService } from './triage.service';
import { TriageController } from './triage.controller';
import { PatientModule } from '../patient/patient.module';
import { HospitalModule } from '../hospital/hospital.module';
import { ClimateModule } from '../climate/climate.module';
import { AIModule } from '../ai/ai.module';

import { MulterModule } from '@nestjs/platform-express';
import { DocumentService } from './document.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TriageRecord]),
    forwardRef(() => PatientModule),
    HospitalModule,
    ClimateModule,
    AIModule,
    MulterModule.register({
      dest: './uploads',
    }),
  ],
  controllers: [TriageController],
  providers: [TriageService, DocumentService],
  exports: [TriageService, DocumentService],
})
export class TriageModule {}
