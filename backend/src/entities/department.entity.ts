import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Hospital } from './hospital.entity';
import { DepartmentType } from './department.enum';

@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: DepartmentType,
  })
  name: DepartmentType;

  @Column('uuid')
  hospitalId: string;

  @ManyToOne(() => Hospital, (hospital) => hospital.departments)
  @JoinColumn({ name: 'hospitalId' })
  hospital: Hospital;

  @Column({ default: true })
  isActive: boolean;
}
