import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { District } from '../entities/district.entity';
import { DistrictClimateMetric } from '../entities/climate-metric.entity';
import { TAMIL_NADU_DISTRICTS } from './constants'; 

@Injectable()
export class ClimateService implements OnModuleInit {
  constructor(
    @InjectRepository(District)
    private districtRepository: Repository<District>,
    @InjectRepository(DistrictClimateMetric)
    private metricRepository: Repository<DistrictClimateMetric>,
  ) {}

  async onModuleInit() {
    await this.seedDistricts();
  }

  private async seedDistricts() {
    for (const districtData of TAMIL_NADU_DISTRICTS) {
      const exists = await this.districtRepository.findOne({ where: { id: districtData.id } });
      if (!exists) {
        console.log(`Seeding missing district: ${districtData.name}`);
        await this.districtRepository.save(districtData);
      }
    }
  }

  async getLatestMetricsForAllDistricts() {
    // Return ALL metrics for trend analysis
    return this.metricRepository
      .createQueryBuilder('metric')
      .leftJoinAndSelect('metric.district', 'district')
      .orderBy('metric.date', 'ASC')
      .getMany();
  }

  async getDistrictMetrics(districtId: string, startDate?: string, endDate?: string) {
    const query = this.metricRepository.createQueryBuilder('metric')
      .where('metric.districtId = :districtId', { districtId })
      .orderBy('metric.date', 'DESC');

    if (startDate) {
      query.andWhere('metric.date >= :startDate', { startDate });
    }
    if (endDate) {
      query.andWhere('metric.date <= :endDate', { endDate });
    } else {
       // Default limit if no date range is specified
       query.take(30);
    }

    return query.getMany();
  }

  async getDistrictRisks(districtId: string, date?: string) {
    const where: any = { districtId };
    if (date) {
      where.date = date;
    }

    const metric = await this.metricRepository.findOne({
      where,
      order: { date: 'DESC' },
    });
    return metric ? metric.risks : null;
  }

  async getLatestDayMetrics() {
    const latestDateResult = await this.metricRepository
      .createQueryBuilder('metric')
      .select('MAX(metric.date)', 'maxDate')
      .getRawOne();
    
    const maxDate = latestDateResult?.maxDate;
    if (!maxDate) return [];

    return this.metricRepository.find({
      where: { date: maxDate },
      relations: ['district']
    });
  }

  async generateAlerts() {
    const latestDateResult = await this.metricRepository
      .createQueryBuilder('metric')
      .select('MAX(metric.date)', 'maxDate')
      .getRawOne();
    
    const maxDate = latestDateResult?.maxDate;
    if (!maxDate) return [];

    // Look at last 7 days of data
    const sevenDaysAgo = new Date(maxDate);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const allRecentMetrics = await this.metricRepository.createQueryBuilder('metric')
      .leftJoinAndSelect('metric.district', 'district')
      .where('metric.date >= :startDate', { startDate: sevenDaysAgo.toISOString().split('T')[0] })
      .orderBy('metric.date', 'DESC')
      .getMany();

    const alerts: any[] = [];
    const processedDistricts = new Set<string>();

    for (const metric of allRecentMetrics) {
      const districtKey = `${metric.district.id}`;
      // Only one alert per type per district (latest first due to sort)
      
      // 1. Heatwave Alert
      if (metric.temperature > 35 && !processedDistricts.has(`${districtKey}-heat`)) {
        const roundedVal = Math.round(metric.temperature * 10) / 10;
        alerts.push({
          id: `heat-${metric.district.id}-${metric.date}`,
          type: 'HEATWAVE',
          severity: metric.temperature > 40 ? 'Critical' : 'High',
          title: 'Extreme Heat Warning',
          location: metric.district.name,
          description: `Heat spike detected on ${metric.date} (${roundedVal}°C). High risk of dehydration and heat stress.`,
          value: roundedVal,
          unit: '°C'
        });
        processedDistricts.add(`${districtKey}-heat`);
      }

      // 2. Heavy Rainfall Alert
      if (metric.rainfall > 15 && !processedDistricts.has(`${districtKey}-rain`)) {
        const roundedVal = Math.round(metric.rainfall * 10) / 10;
        alerts.push({
          id: `rain-${metric.district.id}-${metric.date}`,
          type: 'RAINFALL',
          severity: metric.rainfall > 30 ? 'Critical' : 'High',
          title: 'Flood Risk Advisory',
          location: metric.district.name,
          description: `Intense precipitation (${roundedVal}mm) on ${metric.date}. Increased risk of waterborne diseases and flooding.`,
          value: roundedVal,
          unit: 'mm'
        });
        processedDistricts.add(`${districtKey}-rain`);
      }

      // 3. Health Risk Alerts (Dengue, Asthma, etc.)
      if (metric.risks) {
        const getSeverity = (risk: number) => risk > 0.70 ? 'Critical' : (risk > 0.35 ? 'High' : 'Moderate');
        const riskThreshold = 0.05; // 5% decimal to show active forecast evaluations
        
        if (metric.risks.DENGUE > riskThreshold && !processedDistricts.has(`${districtKey}-dengue`)) {
            const severity = getSeverity(metric.risks.DENGUE);
            alerts.push({
                id: `dengue-${metric.district.id}-${metric.date}`,
                type: 'AIR_QUALITY',
                severity,
                title: 'Dengue Advisory',
                location: metric.district.name,
                description: `Elevated vector-borne risk (${(metric.risks.DENGUE * 100).toFixed(1)}%). Predicted spike based on recent humidity/rainfall trends.`,
                value: metric.risks.DENGUE * 100,
                unit: '%'
            });
            processedDistricts.add(`${districtKey}-dengue`);
        }
        if (metric.risks.ASTHMA > riskThreshold && !processedDistricts.has(`${districtKey}-asthma`)) {
            const severity = getSeverity(metric.risks.ASTHMA);
            alerts.push({
                id: `asthma-${metric.district.id}-${metric.date}`,
                type: 'AIR_QUALITY',
                severity,
                title: 'Respiratory Alert',
                location: metric.district.name,
                description: `Risk for respiratory issues (${(metric.risks.ASTHMA * 100).toFixed(1)}%) projected based on particulate matter trends.`,
                value: metric.risks.ASTHMA * 100,
                unit: '%'
            });
            processedDistricts.add(`${districtKey}-asthma`);
        }
        if (metric.risks.HEAT_STROKE > riskThreshold && !processedDistricts.has(`${districtKey}-heatstroke`)) {
            const severity = getSeverity(metric.risks.HEAT_STROKE);
            alerts.push({
                id: `hs-${metric.district.id}-${metric.date}`,
                type: 'HEATWAVE',
                severity,
                title: 'Heat Stress Advisory',
                location: metric.district.name,
                description: `Thermal risk thresholds detected (${(metric.risks.HEAT_STROKE * 100).toFixed(1)}%). Monitor elderly patients for dehydration.`,
                value: metric.risks.HEAT_STROKE * 100,
                unit: '%'
            });
            processedDistricts.add(`${districtKey}-heatstroke`);
        }
        if (metric.risks.MALARIA > riskThreshold && !processedDistricts.has(`${districtKey}-malaria`)) {
            const severity = getSeverity(metric.risks.MALARIA);
            alerts.push({
                id: `malaria-${metric.district.id}-${metric.date}`,
                type: 'AIR_QUALITY',
                severity,
                title: 'Malaria Surveillance',
                location: metric.district.name,
                description: `Sustained humidity levels (${metric.humidity}%) increase potential for vector activity (${(metric.risks.MALARIA * 100).toFixed(1)}%).`,
                value: metric.risks.MALARIA * 100,
                unit: '%'
            });
            processedDistricts.add(`${districtKey}-malaria`);
        }
        if (metric.risks.CHOLERA > riskThreshold && !processedDistricts.has(`${districtKey}-cholera`)) {
            const severity = getSeverity(metric.risks.CHOLERA);
            alerts.push({
                id: `cholera-${metric.district.id}-${metric.date}`,
                type: 'RAINFALL',
                severity,
                title: 'Enteric Disease Risk',
                location: metric.district.name,
                description: `Post-precipitation contamination risk identified (${(metric.risks.CHOLERA * 100).toFixed(1)}%). Advisory for clean water access.`,
                value: metric.risks.CHOLERA * 100,
                unit: '%'
            });
            processedDistricts.add(`${districtKey}-cholera`);
        }
      }
    }
    
    // Sort by severity (Critical first)
    return alerts.sort((a, b) => {
      const order = { 'Critical': 0, 'High': 1, 'Moderate': 2 };
      return order[a.severity] - order[b.severity];
    }).slice(0, 10);
  }
}
