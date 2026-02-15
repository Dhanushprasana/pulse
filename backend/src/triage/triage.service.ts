import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AIService } from '../ai/ai.service';
import { MLService } from '../ai/ml.service';
import { TriageRecord } from '../entities/triage.entity';
import { ClimateService } from '../climate/climate.service';

@Injectable()
export class TriageService implements OnModuleInit {
  constructor(
    @InjectRepository(TriageRecord)
    private triageRepository: Repository<TriageRecord>,
    private climateService: ClimateService,
    private aiService: AIService,
    private mlService: MLService,
  ) {}

  async onModuleInit() {
    await this.seedTriageRecords();
  }

  private async seedTriageRecords() {
    // Wait for patients and hospitals to be seeded
    await new Promise(resolve => setTimeout(resolve, 3000));

    const patientRepo = this.triageRepository.manager.getRepository('Patient');
    const hospitalRepo = this.triageRepository.manager.getRepository('Hospital');
    
    const chennaiHospital = await hospitalRepo.findOne({ where: { email: 'chennai@pulse.ai' } });
    if (!chennaiHospital) return;

    const triageData = [
      { email: 'arun@example.com', symptoms: ['Cough', 'Shortness of breath'], priority: 'Urgent (30-60 mins)', status: 'Pending', climateScore: 0.85, climateJustification: 'High Air Quality risk (85%) correlates with symptoms.', department: 'Respiratory' },
      { email: 'sanjay@example.com', symptoms: ['Chest Pain', 'Dizziness'], priority: 'Emergency (10 mins)', status: 'In Progress', climateScore: 0.2, climateJustification: '', department: 'Emergency' },
      { email: 'priya@example.com', symptoms: ['High Fever', 'Body ache'], priority: 'Semi-Urgent (60-120 mins)', status: 'Pending', climateScore: 0.72, climateJustification: 'Elevated Dengue risk (72%) detected.', department: 'General Medicine' }
    ];

    console.log('Synchronizing triage queue for sample patients...');
    for (const data of triageData) {
      const patient = await patientRepo.findOne({ where: { email: data.email } });
      if (patient) {
        const exists = await this.triageRepository.findOne({ where: { patientId: patient.id } });
        if (!exists) {
          await this.triageRepository.save({
            patientId: patient.id,
            hospitalId: chennaiHospital.id,
            symptoms: data.symptoms,
            priority: data.priority,
            status: data.status,
            climateScore: data.climateScore,
            climateJustification: data.climateJustification,
            department: data.department,
            createdAt: new Date()
          });
        }
      }
    }
  }

  async create(triageData: Partial<TriageRecord>): Promise<TriageRecord> {
    const triage = this.triageRepository.create(triageData);
    return this.triageRepository.save(triage);
  }

  async analyzeSymptoms(
    input: { symptoms?: string[]; description?: string; mlData?: any },
    districtId?: string,
    date?: string,
  ): Promise<{ priority: string; suggestions: string[]; climateRelativity: number; risk_score: number; department: string; possibleConditions: string[]; climateJustification?: string }> {
    let priority = 'Non-Urgent (120-240 mins)';
    let suggestions: string[] = [];
    let risk_score = 1;
    let department = 'General Medicine';
    let possibleConditions: string[] = [];

    // Step 1: Base Assessment from AI/ML (Slow part)
    let base: any = { priority, suggestions, risk_score, department, possibleConditions };
    if (input.mlData) {
      const mlResult = await this.mlService.predictRisk(input.mlData);
      if (mlResult.priority === 'High') {
        priority = 'Emergency (10 mins)';
        risk_score = 4;
      } else if (mlResult.priority === 'Medium') {
        priority = 'Urgent (30-60 mins)';
        risk_score = 3;
      } else {
        priority = 'Non-Urgent (120-240 mins)';
        risk_score = 1;
      }
      suggestions = mlResult.suggestions;
      base = { ...base, priority, suggestions, risk_score, department, possibleConditions };
      base.confidence = mlResult.confidence;
      base.probabilityPerClass = mlResult.probability_per_class;
      base.confidenceLevel = mlResult.confidence_level;
      base.validation = mlResult.validation;
    } else {
      const aiInput = input.description || (input.symptoms ? input.symptoms.join(', ') : '');
      const aiResult = await this.aiService.analyzeSymptoms(aiInput);
      priority = aiResult.priority === 'High' ? 'Emergency (10 mins)' : (aiResult.priority === 'Medium' ? 'Urgent (30-60 mins)' : 'Non-Urgent (120-240 mins)');
      suggestions = aiResult.suggestions;
      risk_score = aiResult.risk_score;
      department = (aiResult as any).department || 'General Medicine';
      possibleConditions = (aiResult as any).possibleConditions || [];
      base = { priority, suggestions, risk_score, department, possibleConditions };
    }

    // Step 2 & 3: Fast refinements and Climate mods
    return this.applyClimateModifications(
        base,
        input,
        districtId,
        date
    );
  }

  async applyClimateModifications(
    base: any,
    input: { symptoms?: string[]; description?: string },
    districtId?: string,
    date?: string
  ) {
    let { priority, risk_score, department } = base;
    let climateRelativity = 0;
    let climateJustification = '';

    const textToCheck = (input.description || (input.symptoms ? input.symptoms.join(' ') : '')).toLowerCase();

    // Keyword Refinement (Fast)
    if (textToCheck.includes('cardiac arrest') || textToCheck.includes('unconscious') || textToCheck.includes('not breathing') || textToCheck.includes('severe trauma')) {
        priority = 'Resuscitation (Immediate)';
        risk_score = 5;
        department = 'Emergency';
    } else if ((textToCheck.includes('chest pain') || textToCheck.includes('stroke')) && risk_score < 4) {
        priority = 'Emergency (10 mins)';
        risk_score = 4;
        department = 'Emergency';
    } else if ((textToCheck.includes('fracture') || textToCheck.includes('broken')) && risk_score < 3) {
        priority = 'Urgent (30-60 mins)';
        risk_score = 3;
        department = 'Orthopedics';
    }

    // Climate-Driven Risk Modification (Fast)
    if (districtId) {
      const risks = await this.climateService.getDistrictRisks(districtId, date);
      if (risks) {
        const symptomToRiskMap: { [key: string]: string } = {
          fever: 'DENGUE',
          breathing: 'ASTHMA',
          cough: 'ASTHMA',
          exhaustion: 'HEAT_STROKE',
          headache: 'HEAT_STROKE',
          diarrhea: 'TYPHOID',
        };

        for (const [key, riskType] of Object.entries(symptomToRiskMap)) {
          if (textToCheck.includes(key) && risks[riskType] > 60) {
            climateRelativity = Math.max(climateRelativity, risks[riskType]);
            if (risks[riskType] > 75) {
                climateJustification = `High ${riskType} risk (${risks[riskType]}%) in your district correlates with reported symptoms. Priority elevated due to environmental factors.`;
                if (risk_score < 3) {
                    priority = 'Urgent (30-60 mins)';
                    risk_score = 3;
                } else if (risk_score === 3) {
                    priority = 'Emergency (10 mins)';
                    risk_score = 4;
                }
            } else {
                 climateJustification = `Elevated ${riskType} risk (${risks[riskType]}%) detected. Monitor symptoms closely.`;
            }
          }
        }
      }
    }

    return { ...base, priority, risk_score, department, climateRelativity, climateJustification };
  }

  async findByHospitalId(hospitalId: string, date?: string): Promise<any[]> {
    const patientRepo = this.triageRepository.manager.getRepository('Patient');
    
    // 1. Fetch all patients for this hospital
    const patients = await patientRepo.find({ where: { hospitalId } });
    if (patients.length === 0) return [];

    // 2. Fetch all triage records for these patients to get status/symptoms
    // Only fetch records before or on the selected date
    const triageRecords = await this.triageRepository.find({
        where: { hospitalId },
        relations: ['patient'],
        order: { createdAt: 'DESC' }
    });

    const results: any[] = [];
    const evaluationDate = date || new Date().toISOString().split('T')[0];

    // Map to keep only the LATEST triage record per patient
    const latestTriageMap = new Map<string, TriageRecord>();
    for (const record of triageRecords) {
        if (!latestTriageMap.has(record.patientId)) {
            latestTriageMap.set(record.patientId, record);
        }
    }

    for (const patient of patients) {
        const latestRecord = latestTriageMap.get(patient.id);
        
        // Use latest triage symptoms if available, else fallback to medicalHistory
        const symptoms = latestRecord?.symptoms || (patient.medicalHistory ? [patient.medicalHistory] : []);
        const description = latestRecord?.symptoms?.join(', ') || patient.medicalHistory || '';

        // Create a clinical baseline
        const base = {
            priority: latestRecord?.priority || 'Non-Urgent (120-240 mins)',
            risk_score: 1, // Default base risk
            department: latestRecord?.department || 'General Medicine',
            suggestions: [],
            possibleConditions: []
        };

        // Perform dynamic daily assessment (FAST: keyword + climate math only)
        const updatedAssessment = await this.applyClimateModifications(
            base,
            { symptoms, description },
            patient.districtId,
            evaluationDate
        );

        results.push({
            id: latestRecord?.id || `dynamic-${patient.id}`,
            patientId: patient.id,
            patient: patient,
            symptoms: symptoms,
            priority: updatedAssessment.priority,
            status: latestRecord?.status || 'Pending',
            department: updatedAssessment.department,
            climateScore: updatedAssessment.climateRelativity / 100,
            climateJustification: updatedAssessment.climateJustification,
            createdAt: latestRecord?.createdAt || new Date(evaluationDate),
            isDynamic: !latestRecord
        });
    }

    // Sort by priority (this logic usually happens in frontend but good to have here)
    return results;
  }

  async updateStatus(id: string, status: string): Promise<TriageRecord | null> {
    await this.triageRepository.update(id, { status });
    return this.triageRepository.findOne({ where: { id } });
  }
}
