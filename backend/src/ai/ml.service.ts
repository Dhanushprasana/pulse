import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MLService {
  private readonly logger = new Logger(MLService.name);
  private readonly flaskUrl: string;

  constructor(private configService: ConfigService) {
    this.flaskUrl = this.configService.get<string>('FLASK_URL') || 'http://localhost:5000';
  }

  async predictRisk(data: any): Promise<{
    priority: string;
    suggestions: string[];
    risk_score: number;
    probabilities: number[];
    confidence?: number;
    probability_per_class?: Record<string, number>;
    confidence_level?: string;
    validation?: { valid: boolean; warnings?: string[] };
  }> {
    try {
      const response = await fetch(`${this.flaskUrl}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Flask API returned ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      this.logger.error(`Failed to get ML prediction: ${error.message}`);
      return {
        priority: 'Medium',
        suggestions: ['ML analysis unavailable. Falling back to default triage.'],
        risk_score: 1,
        probabilities: [0.3, 0.4, 0.3],
        confidence: 0.4,
        probability_per_class: { Low: 0.3, Moderate: 0.4, High: 0.3 },
        confidence_level: 'low',
        validation: { valid: false, warnings: ['ML service unavailable'] },
      };
    }
  }

  async getModelMetrics(): Promise<any> {
    try {
      const response = await fetch(`${this.flaskUrl}/metrics`);
      return response.ok ? await response.json() : null;
    } catch {
      return null;
    }
  }

  async getTriageForecast(days = 14, districts?: string[]): Promise<any> {
    try {
      const params = new URLSearchParams();
      params.set('days', String(days));
      if (districts?.length) params.set('districts', districts.join(','));
      const url = `${this.flaskUrl}/forecast/triage?${params}`;
      this.logger.debug(`Calling Flask forecast: ${url}`);
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });
      
      if (!response.ok) {
        this.logger.error(`Flask returned ${response.status}: ${response.statusText}`);
        return null;
      }
      
      const data = await response.json();
      this.logger.debug(`Flask forecast returned: ${data.triage_forecast?.length || 0} records`);
      return data;
    } catch (error) {
      this.logger.error(`Failed to get triage forecast: ${error.message}`);
      return null;
    }
  }
}
