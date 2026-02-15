import { Entity, PrimaryColumn, Column, OneToMany } from 'typeorm';
import { DistrictClimateMetric } from './climate-metric.entity';

@Entity('districts')
export class District {
  @PrimaryColumn()
  id: string; // e.g., 'chennai', 'coimbatore'

  @Column()
  name: string;

  @Column({ type: 'float' })
  lat: number;

  @Column({ type: 'float' })
  lng: number;

  @Column()
  region: string; // 'North', 'South', etc.

  @OneToMany(() => DistrictClimateMetric, (metric: DistrictClimateMetric) => metric.district)
  metrics: DistrictClimateMetric[];
}
