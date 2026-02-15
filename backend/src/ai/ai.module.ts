import { Module } from '@nestjs/common';
import { AIService } from './ai.service';
import { MLService } from './ml.service';

@Module({
  providers: [AIService, MLService],
  exports: [AIService, MLService],
})
export class AIModule {}
