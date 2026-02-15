import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transfer } from '../entities/transfer.entity';

@Injectable()
export class TransferService implements OnModuleInit {
  constructor(
    @InjectRepository(Transfer)
    private transferRepository: Repository<Transfer>,
  ) {}

  async onModuleInit() {
    await this.seedTransfers();
  }

  private async seedTransfers() {
    const count = await this.transferRepository.count();
    if (count > 0) {
      return; // Already seeded
    }

    // Wait for other entities to be seeded
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Find seeded entities
    const patientRepo = this.transferRepository.manager.getRepository('Patient');
    const hospitalRepo = this.transferRepository.manager.getRepository('Hospital');
    
    const sarahPatient = await patientRepo.findOne({ where: { email: 'sarah@example.com' } });
    const chennaiHospital = await hospitalRepo.findOne({ where: { email: 'chennai@pulse.ai' } });
    const coimbatoreHospital = await hospitalRepo.findOne({ where: { email: 'coimbatore@pulse.ai' } });

    if (!sarahPatient || !chennaiHospital || !coimbatoreHospital) {
      console.warn('Required entities not found for transfer seeding');
      return;
    }

    const sampleTransfers = [
      {
        patientId: sarahPatient.id,
        patientName: 'Sarah Smith',
        fromHospitalId: chennaiHospital.id,
        toHospitalId: coimbatoreHospital.id,
        reason: 'Specialist neurologist consultation needed',
        status: 'Pending',
        requestedBy: 'Dr. Johnson',
        requestedAt: new Date('2024-01-14T15:30:00'),
      },
    ];

    console.log('Seeding sample transfers...');
    for (const transfer of sampleTransfers) {
      await this.transferRepository.save(transfer);
    }
  }

  async findByHospitalId(hospitalId: string, direction: 'outgoing' | 'incoming'): Promise<Transfer[]> {
    const where = direction === 'outgoing' 
      ? { fromHospitalId: hospitalId }
      : { toHospitalId: hospitalId };
    
    return this.transferRepository.find({
      where,
      relations: ['patient', 'fromHospital', 'toHospital'],
      order: { requestedAt: 'DESC' },
    });
  }

  async create(transferData: Partial<Transfer>): Promise<Transfer> {
    const transfer = this.transferRepository.create(transferData);
    return this.transferRepository.save(transfer);
  }

  async updateStatus(id: string, status: string): Promise<Transfer | null> {
    await this.transferRepository.update(id, { status });
    return this.transferRepository.findOne({ where: { id } });
  }
}
