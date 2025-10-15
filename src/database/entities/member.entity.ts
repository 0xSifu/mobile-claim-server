import { Entity, PrimaryGeneratedColumn, PrimaryColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { MedicalRecord } from './medical-record.entity';
import { InsuranceEvaluation } from './insurance-evaluation.entity';

@Entity('members')
export class Member {
  @PrimaryColumn()
  member_id: number;

  @Column({ nullable: true })
  nama_member: string;

  @Column({ nullable: true })
  gender: string;

  @Column({ type: 'date', nullable: true })
  dob: Date;

  @Column({ type: 'float', nullable: true })
  tinggi_cm: number;

  @Column({ type: 'float', nullable: true })
  berat_kg: number;
  
  @Column({ nullable: true })
  phone: string;
  
  @Column({ nullable: true })
  email: string;
  
  @Column({ nullable: true })
  bank_name: string;
  
  @Column({ nullable: true })
  account_number: string;
  
  @Column({ nullable: true })
  account_beneficiary: string;
  
  @Column({ nullable: true })
  disease: string;
  
  @Column({ type: 'float', nullable: true })
  sistol: number;
  
  @Column({ type: 'float', nullable: true })
  diastol: number;

  @Column({ nullable: true, type: 'text', default: 'false' })
  smoker: string;

  @Column({ nullable: true, type: 'text', default: 'false' })
  alcoholic: string;

  @Column({ nullable: true, type: 'text' })
  image_url: string;

  @Column({ type: 'jsonb', nullable: true })
  face_embedding: any;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updated_at: Date;

  @OneToMany(() => MedicalRecord, record => record.member)
  medical_records: MedicalRecord[];

  @OneToMany(() => InsuranceEvaluation, evaluation => evaluation.member)
  evaluations: InsuranceEvaluation[];
}
