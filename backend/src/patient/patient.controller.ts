import { Controller, Post, Body, Get, Param, Inject, forwardRef } from '@nestjs/common';
import { PatientService } from './patient.service';
import { TriageService } from '../triage/triage.service';

@Controller('patients')
export class PatientController {
  constructor(
    private readonly patientService: PatientService,
    @Inject(forwardRef(() => TriageService))
    private readonly triageService: TriageService,
  ) {}

  @Post('register')
  async register(@Body() body: any) {
    const patient = await this.patientService.create(body);
    
    // Auto-triage logic
    if (patient.hospitalId) {
        try {
            const assessment = await this.triageService.analyzeSymptoms(
                { symptoms: [], description: patient.medicalHistory },
                patient.districtId
            );

            await this.triageService.create({
                patientId: patient.id,
                hospitalId: patient.hospitalId,
                symptoms: patient.medicalHistory ? [patient.medicalHistory] : [],
                priority: assessment.priority,
                department: assessment.department,
                climateScore: (assessment.climateRelativity || 0) / 100,
                climateJustification: assessment.climateJustification,
                status: 'Pending',
            });
        } catch (error) {
            console.error('Failed to auto-triage patient:', error);
        }
    }

    const { password, ...result } = patient;
    return result;
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const patient = await this.patientService.validateCredentials(body.email, body.password);
    if (!patient) {
      return { success: false, message: 'Invalid credentials' };
    }
    const { password, ...result } = patient;
    return { success: true, patient: result };
  }

  @Get(':id')
  async getPatient(@Param('id') id: string) {
    const patient = await this.patientService.findById(id);
    if (!patient) {
      return { message: 'Patient not found' };
    }
    const { password, ...result } = patient;
    return result;
  }
}
