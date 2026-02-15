import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Patient } from './patient.entity';
import { Hospital } from './hospital.entity';

@Entity('triage_records')
export class TriageRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  patientId: string;

  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column('uuid', { nullable: true })
  hospitalId: string;

  @ManyToOne(() => Hospital)
  @JoinColumn({ name: 'hospitalId' })
  hospital: Hospital;

  @Column('json')
  symptoms: any; // JSON array of symptoms

  @Column({ default: 'Medium' })
  priority: string; // High, Medium, Low

  @Column({ default: 'Pending' })
  status: string; // Pending, Attended, Completed

  @Column({ type: 'float', default: 0 })
  climateScore: number;

  @Column({ nullable: true })
  climateJustification: string;

  @Column({ default: 'General Medicine' })
  department: string;

  @CreateDateColumn()
  createdAt: Date;
}
