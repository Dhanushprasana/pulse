import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ClimateService } from './climate.service';
import { ClimateOrchestrationService } from './orchestration.service';
import { MLService } from '../ai/ml.service';

@Controller('climate')
export class ClimateController {
  constructor(
    private readonly climateService: ClimateService,
    private readonly orchestrationService: ClimateOrchestrationService,
    private readonly mlService: MLService,
  ) {}

  @Get('forecast-triage')
  async getTriageForecast(
    @Query('days') days?: string,
    @Query('districts') districts?: string,
  ) {
    const daysNum = Math.min(15, Math.max(1, parseInt(days || '15', 10) || 15));
    const districtList = districts ? districts.split(',').map((d) => d.trim()).filter(Boolean) : undefined;
    const result = await this.mlService.getTriageForecast(daysNum, districtList);
    return result || { error: 'Forecast unavailable', climate_forecast: [], triage_forecast: [] };
  }

  @Get('districts/latest')
  async getLatestDistrictsMetrics() {
    return this.climateService.getLatestMetricsForAllDistricts();
  }

  @Get('districts/:districtId/metrics')
  async getDistrictMetrics(
    @Param('districtId') districtId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.climateService.getDistrictMetrics(districtId, startDate, endDate);
  }

  @Get('districts/:districtId/risks')
  async getDistrictRisks(@Param('districtId') districtId: string) {
    return this.climateService.getDistrictRisks(districtId);
  }

  @Post('trigger-analysis')
  async triggerAnalysis() {
    return this.orchestrationService.triggerRiskAnalysis();
  }

  @Get('alerts')
  async getAlerts() {
    return this.climateService.generateAlerts();
  }
}
