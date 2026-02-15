import { Injectable, Logger } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';

const execPromise = promisify(exec);

@Injectable()
export class ClimateOrchestrationService {
  private readonly logger = new Logger(ClimateOrchestrationService.name);
  private readonly enginePath = path.resolve(__dirname, '../../../../data_engine');

  async triggerRiskAnalysis() {
    this.logger.log('Starting climate risk analysis orchestration...');
    
    try {
      // 1. Ingest latest climate data
      this.logger.log('Running ingest_climate.py...');
      await execPromise(`python ${path.join(this.enginePath, 'ingest_climate.py')}`);
      
      // 2. Run risk engine
      this.logger.log('Running risk_engine.py logic (via sync_db.py)...');
      // In a real scenario, we might have a dedicated runner or the risk engine is part of the sync
      await execPromise(`python ${path.join(this.enginePath, 'sync_db.py')}`);
      
      this.logger.log('Climate risk analysis completed successfully.');
      return { success: true };
    } catch (error) {
      this.logger.error(`Climate orchestration failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }
}
