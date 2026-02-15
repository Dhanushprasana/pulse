import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Patient } from './patient.entity';
import { Hospital } from './hospital.entity';

@Entity('transfers')
export class Transfer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  patientId: string;

  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column()
  patientName: string;

  @Column()
  fromHospitalId: string;

  @ManyToOne(() => Hospital)
  @JoinColumn({ name: 'fromHospitalId' })
  fromHospital: Hospital;

  @Column()
  toHospitalId: string;

  @ManyToOne(() => Hospital)
  @JoinColumn({ name: 'toHospitalId' })
  toHospital: Hospital;

  @Column()
  reason: string;

  @Column({ default: 'Pending' }) // Pending, Approved, Completed, Cancelled
  status: string;

  @Column({ nullable: true })
  requestedBy: string;

  @CreateDateColumn()
  requestedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;
}
