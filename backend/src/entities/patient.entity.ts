import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({ type: 'date', nullable: true })
  dob: Date;

  @Column({ nullable: true })
  gender: string;

  @Column({ nullable: true })
  insuranceProvider: string;

  @Column({ nullable: true })
  policyNumber: string;

  @Column({ nullable: true })
  districtId: string;

  @Column({ nullable: true })
  hospitalId: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  emergencyName: string;

  @Column({ nullable: true })
  emergencyPhone: string;

  @Column({ nullable: true })
  relationship: string;

  @Column({ type: 'text', nullable: true })
  medicalHistory: string;

  @Column({ type: 'text', nullable: true })
  allergies: string;

  @CreateDateColumn()
  createdAt: Date;
}
