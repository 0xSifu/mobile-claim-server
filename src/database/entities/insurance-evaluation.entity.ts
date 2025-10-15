import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Member } from './member.entity';

@Entity('insurance_evaluation')
export class InsuranceEvaluation {
  @PrimaryGeneratedColumn()
  eval_id: number;

  @Column()
  member_id: number;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  evaluation_date: Date;

  @Column({ nullable: true })
  bmi_kategori: string;

  @Column({ nullable: true })
  bp_kategori: string;

  @Column()
  kelayakan: string;

  @Column({ nullable: true })
  catatan: string;

  @ManyToOne(() => Member, member => member.evaluations)
  @JoinColumn({ name: 'member_id' })
  member: Member;
}
