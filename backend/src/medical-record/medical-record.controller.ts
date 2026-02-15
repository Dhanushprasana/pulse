import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { MedicalRecordService } from './medical-record.service';

@Controller('medical-records')
export class MedicalRecordController {
  constructor(private readonly medicalRecordService: MedicalRecordService) {}

  @Get('patient/:patientId')
  async getByPatient(@Param('patientId') patientId: string) {
    return this.medicalRecordService.findByPatientId(patientId);
  }

  @Get('hospital/:hospitalId')
  async getByHospital(@Param('hospitalId') hospitalId: string) {
    return this.medicalRecordService.findByHospitalId(hospitalId);
  }

  @Post()
  async create(@Body() body: any) {
    return this.medicalRecordService.create(body);
  }
}
