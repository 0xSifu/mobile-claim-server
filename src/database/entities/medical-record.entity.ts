import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Member } from './member.entity';

@Entity('medical_records')
export class MedicalRecord {
  @PrimaryGeneratedColumn()
  record_id: number;

  @Column()
  member_id: number;

  @Column()
  sistolik: number;

  @Column()
  diastolik: number;

  @Column({ nullable: true })
  disease: string;

  @Column({ nullable: true })
  medicine: string;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  record_date: Date;

  @ManyToOne(() => Member, member => member.medical_records)
  @JoinColumn({ name: 'member_id' })
  member: Member;
}
