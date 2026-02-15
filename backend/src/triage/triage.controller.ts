import { Body, Controller, Get, Param, Patch, Post, UseInterceptors, UploadedFile, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PatientService } from '../patient/patient.service';
import { TriageService } from './triage.service';
import { DocumentService } from './document.service';
import { MLService } from '../ai/ml.service';

@Controller('triage')
export class TriageController {
  constructor(
    private readonly triageService: TriageService,
    private readonly patientService: PatientService,
    private readonly documentService: DocumentService,
    private readonly mlService: MLService,
  ) {}

  @Get('model-metrics')
  async getModelMetrics() {
    return this.mlService.getModelMetrics() || { model_loaded: false };
  }

  @Post('upload-doc')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new Error('No file uploaded');
    }
    return this.documentService.extractData(file);
  }

  @Post('analyze')
  async analyzeSymptoms(@Body() body: { symptoms?: string[]; patientId: string; description?: string; mlData?: any }) {
    // Validate UUID format to prevent DB crash
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.patientId);
    const patient = (body.patientId && isUuid) ? await this.patientService.findById(body.patientId) : null;
    const districtId = patient?.districtId;
    
    console.log('Analyze Request Body:', JSON.stringify(body, null, 2));

    const analysis = await this.triageService.analyzeSymptoms({
      symptoms: body.symptoms,
      description: body.description,
      mlData: body.mlData
    }, districtId);
    
    // Create triage record if patient exists in DB
    let triageRecordId: string | null = null;
    if (patient) {
      const triageRecord = await this.triageService.create({
        patientId: patient.id,
        symptoms: body.symptoms || [],
        priority: analysis.priority,
        climateScore: analysis.climateRelativity,
        climateJustification: analysis.climateJustification,
        status: 'Pending',
      });
      triageRecordId = triageRecord.id;
    }

    return {
      ...analysis,
      triageRecordId,
    };
  }

  @Get('hospital/:hospitalId/queue')
  async getHospitalQueue(
    @Param('hospitalId') hospitalId: string,
    @Query('date') date?: string
  ) {
    return this.triageService.findByHospitalId(hospitalId, date);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.triageService.updateStatus(id, body.status);
  }
}
