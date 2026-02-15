import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { District } from './district.entity';

@Entity('district_climate_metrics')
export class DistrictClimateMetric {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => District, (district: District) => district.metrics)
  district: District;

  @Column()
  districtId: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'float' })
  temperature: number;

  @Column({ type: 'float' })
  rainfall: number;

  @Column({ type: 'float' })
  humidity: number;

  @Column({ type: 'float', nullable: true })
  pm25: number;

  @Column({ type: 'jsonb' })
  risks: {
    HEAT_STROKE: number;
    DENGUE: number;
    ASTHMA: number;
    TYPHOID: number;
    [key: string]: number;
  };

  @CreateDateColumn()
  createdAt: Date;
}
