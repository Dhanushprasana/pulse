import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private readonly ollamaUrl: string;
  private readonly model: string;

  constructor(private configService: ConfigService) {
    this.ollamaUrl = this.configService.get<string>('OLLAMA_URL', 'http://localhost:11434');
    this.model = this.configService.get<string>('OLLAMA_MODEL', 'mistral');
  }

  async analyzeSymptoms(input: string[] | string): Promise<{ priority: string; suggestions: string[]; risk_score: number; department: string; possibleConditions: string[] }> {
    const symptomsText = Array.isArray(input) ? input.join(', ') : input;
    const prompt = `
      You are a medical triage assistant. Analyze the following symptoms and determine the risk level (High, Moderate, Low).
      
      Symptoms: ${symptomsText}
      
      Respond STRICTLY in JSON format:
      {
        "priority": "High/Moderate/Low",
        "risk_score": 0, // 0 for Low, 1 for Moderate, 2 for High
        "suggestions": ["suggestion 1", "suggestion 2"],
        "department": "Department Name (e.g. Cardiology, Emergency, General Medicine)",
        "possibleConditions": ["Condition 1", "Condition 2"]
      }
    `;

    try {
      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          prompt,
          stream: false,
          format: 'json',
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.statusText}`);
      }

      const data = await response.json();
      const result = JSON.parse(data.response);
      
      return {
        priority: result.priority || 'Low',
        suggestions: result.suggestions || [],
        risk_score: result.risk_score !== undefined ? result.risk_score : (result.priority === 'High' ? 2 : (result.priority === 'Moderate' ? 1 : 0)),
        department: result.department || 'General Medicine',
        possibleConditions: result.possibleConditions || ['Seeking more info...'],
      };
    } catch (error) {
      this.logger.error(`Failed to analyze symptoms with AI: ${error.message}`);
      // Fallback
      return {
        priority: 'Low',
        suggestions: ['AI analysis unavailable. Please consult a doctor.'],
        risk_score: 0,
        department: 'General Medicine',
        possibleConditions: ['Unknown']
      };
    }
  }

  private fallbackAnalysis(symptoms: string[]): { priority: string; suggestions: string[] } {
    const symptomsLower = symptoms.map(s => s.toLowerCase());
    const highPriorityKeywords = ['chest pain', 'difficulty breathing', 'severe bleeding', 'unconscious'];
    
    if (symptomsLower.some(s => highPriorityKeywords.some(k => s.includes(k)))) {
      return {
        priority: 'High',
        suggestions: ['Seek emergency care immediately', 'Call emergency services'],
      };
    }

    return {
      priority: 'Medium',
      suggestions: ['Monitor symptoms', 'Consult a doctor if worsening'],
    };
  }
}
