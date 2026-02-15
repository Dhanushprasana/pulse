import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { District } from '../entities/district.entity';
import { DistrictClimateMetric } from '../entities/climate-metric.entity';
import { ClimateService } from './climate.service';
import { ClimateController } from './climate.controller';
import { ClimateOrchestrationService } from './orchestration.service';
import { AIModule } from '../ai/ai.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([District, DistrictClimateMetric]),
    AIModule,
  ],
  providers: [ClimateService, ClimateOrchestrationService],
  controllers: [ClimateController],
  exports: [ClimateService, ClimateOrchestrationService],
})
export class ClimateModule {}
