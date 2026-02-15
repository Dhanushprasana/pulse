import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Department } from './department.entity';

@Entity('hospitals')
export class Hospital {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  districtId: string;

  @Column({ default: 'Manual' })
  source: string; // Manual, OpenStreetMap

  @Column({ default: 'General' })
  type: string; // General, Specialty, etc.

  @Column({ type: 'int', default: 0 })
  availableBeds: number;

  @OneToMany(() => Department, (department) => department.hospital)
  departments: Department[];

  @CreateDateColumn()
  createdAt: Date;
}
