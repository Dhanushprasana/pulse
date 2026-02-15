import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { PatientModule } from './patient/patient.module';
import { HospitalModule } from './hospital/hospital.module';
import { TriageModule } from './triage/triage.module';
import { ClimateModule } from './climate/climate.module';
import { AIModule } from './ai/ai.module';
import { MedicalRecordModule } from './medical-record/medical-record.module';
import { TransferModule } from './transfer/transfer.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    PatientModule,
    HospitalModule,
    TriageModule,
    ClimateModule,
    AIModule,
    MedicalRecordModule,
    TransferModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
