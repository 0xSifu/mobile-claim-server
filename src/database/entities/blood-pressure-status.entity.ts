import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('blood_pressure_status')
export class BloodPressureStatus {
  @PrimaryGeneratedColumn()
  status_id: number;

  @Column()
  min_sistolik: number;

  @Column()
  max_sistolik: number;

  @Column()
  min_diastolik: number;

  @Column()
  max_diastolik: number;

  @Column()
  kategori: string;
}
