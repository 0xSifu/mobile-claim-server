import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('bmi_status')
export class BmiStatus {
  @PrimaryGeneratedColumn()
  status_id: number;

  @Column({ type: 'float' })
  min_bmi: number;

  @Column({ type: 'float' })
  max_bmi: number;

  @Column({ default: 'Unknown' })
  kategori: string;

  @Column({ nullable: true })
  risiko: string;
}
