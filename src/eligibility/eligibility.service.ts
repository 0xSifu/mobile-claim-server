import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Member } from '../database/entities/member.entity';
import { InsuranceEvaluation } from '../database/entities/insurance-evaluation.entity';
import { MembersService } from '../members/members.service';
import { EligibilityResultDto } from './dto/eligibility-result.dto';

// BMI Categories
const BMI_CATEGORIES = {
  UNDERWEIGHT: 'Kurus (Underweight)',
  NORMAL: 'Normal (Ideal)',
  OVERWEIGHT: 'Gemuk (Overweight)',
  OBESITY_I: 'Obesitas Kelas I',
  OBESITY_II: 'Obesitas Kelas II',
  OBESITY_III: 'Obesitas Kelas III',
};

// BMI Loading Rates based on age and BMI category
const BMI_LOADING_RATES = {
  UNDER_10: {
    UNDERWEIGHT: 15,
    NORMAL: 0,
    OVERWEIGHT: 15,
    OBESITY_I: 30,
    OBESITY_II: 45,
    OBESITY_III: 55,
  },
  AGE_10_25: {
    UNDERWEIGHT: 5,
    NORMAL: 0,
    OVERWEIGHT: 12,
    OBESITY_I: 15,
    OBESITY_II: 30,
    OBESITY_III: 25,
  },
  AGE_26_55: {
    UNDERWEIGHT: 10,
    NORMAL: 0,
    OVERWEIGHT: 30,
    OBESITY_I: 50,
    OBESITY_II: 100,
    OBESITY_III: 120,
  },
  OVER_56: {
    UNDERWEIGHT: 15,
    NORMAL: 0,
    OVERWEIGHT: 40,
    OBESITY_I: 75,
    OBESITY_II: 125,
    OBESITY_III: 150,
  },
};

// Social factor loading rates based on age
const SOCIAL_LOADING_RATES = {
  AGE_10_25: {
    SMOKER: 40,
    DRINKING: 25,
    ROUTINE_MEDICINE: 10,
  },
  AGE_26_55: {
    SMOKER: 45,
    DRINKING: 50,
    ROUTINE_MEDICINE: 45,
  },
  OVER_56: {
    SMOKER: 75,
    DRINKING: 75,
    ROUTINE_MEDICINE: 80,
  },
};

// Disease risk levels and loading rates
const DISEASE_RISK_LEVELS = {
  'Hipertensi Ringan': { risk: 'MEDIUM', loadingRate: { '10-25': 10, '26-55': 25, '56+': 25 } },
  'Hipertensi Berat / Tidak Stabil': { risk: 'HIGH', loadingRate: { '10-25': 25, '26-55': 50, '56+': 50 } },
  'Diabetes Tipe 2': { risk: 'MEDIUM', loadingRate: { '10-25': 25, '26-55': 50, '56+': 50 } },
  'Diabetes Tipe 1': { risk: 'VERY_HIGH', loadingRate: { '10-25': 50, '26-55': 100, '56+': 100 } },
  'Asma Ringan': { risk: 'LOW', loadingRate: { '10-25': 0, '26-55': 20, '56+': 20 } },
  'Asma Berat / Kronis': { risk: 'HIGH', loadingRate: { '10-25': 25, '26-55': 50, '56+': 50 } },
  'Penyakit Jantung': { risk: 'VERY_HIGH', loadingRate: { '10-25': 75, '26-55': 100, '56+': 100 } },
  'Penyakit Ginjal Kronis (CKD)': { risk: 'VERY_HIGH', loadingRate: { '10-25': 100, '26-55': 100, '56+': 100 } },
  'Liver (Hati) – Fatty / Hepatitis B': { risk: 'HIGH', loadingRate: { '10-25': 25, '26-55': 50, '56+': 50 } },
  'Penyakit Autoimun (Lupus, RA, dll)': { risk: 'HIGH', loadingRate: { '10-25': 50, '26-55': 100, '56+': 100 } },
  'Tiroid (Hipotiroid / Hipertiroid)': { risk: 'MEDIUM', loadingRate: { '10-25': 10, '26-55': 25, '56+': 25 } },
  'Gangguan Mental Ringan (Depresi, Cemas)': { risk: 'MEDIUM', loadingRate: { '10-25': 25, '26-55': 50, '56+': 50 } },
  'Riwayat Kanker (Remisi < 5 tahun)': { risk: 'VERY_HIGH', loadingRate: { '10-25': 100, '26-55': 100, '56+': 100 } },
  'Riwayat Kanker (Remisi > 5 tahun)': { risk: 'HIGH', loadingRate: { '10-25': 50, '26-55': 100, '56+': 100 } },
  'HIV / AIDS': { risk: 'VERY_HIGH', loadingRate: { '10-25': 100, '26-55': 100, '56+': 100 } },
  'None': { risk: 'LOW', loadingRate: { '10-25': 0, '26-55': 0, '56+': 0 } },
};

@Injectable()
export class EligibilityService {
  private readonly logger = new Logger(EligibilityService.name);

  constructor(
    @InjectRepository(Member)
    private membersRepository: Repository<Member>,
    @InjectRepository(InsuranceEvaluation)
    private evaluationsRepository: Repository<InsuranceEvaluation>,
    private membersService: MembersService,
  ) {}

  /**
   * Calculate BMI from height and weight
   * @param height Height in cm
   * @param weight Weight in kg
   * @returns BMI value
   */
  private calculateBMI(height: number | undefined | null, weight: number | undefined | null): number {
    // Validate inputs
    if (!height || !weight || height <= 0 || weight <= 0) {
      this.logger.error(`Invalid height (${height}) or weight (${weight}) for BMI calculation`);
      throw new BadRequestException('Invalid height or weight values for BMI calculation');
    }
    
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
  }

  /**
   * Get BMI category based on BMI value
   * @param bmi BMI value
   * @returns BMI category
   */
  private getBMICategory(bmi: number): string {
    if (bmi < 18.5) return BMI_CATEGORIES.UNDERWEIGHT;
    if (bmi >= 18.5 && bmi < 25) return BMI_CATEGORIES.NORMAL;
    if (bmi >= 25 && bmi < 30) return BMI_CATEGORIES.OVERWEIGHT;
    if (bmi >= 30 && bmi < 35) return BMI_CATEGORIES.OBESITY_I;
    if (bmi >= 35 && bmi < 40) return BMI_CATEGORIES.OBESITY_II;
    return BMI_CATEGORIES.OBESITY_III;
  }

  /**
   * Get age category for loading rate calculations
   * @param birthDate Date of birth
   * @returns Age category
   */
  private getAgeCategory(birthDate: Date): 'UNDER_10' | 'AGE_10_25' | 'AGE_26_55' | 'OVER_56' {
    const today = new Date();
    const birth = new Date(birthDate);
    const age = today.getFullYear() - birth.getFullYear();
    
    if (age < 10) return 'UNDER_10';
    if (age >= 10 && age <= 25) return 'AGE_10_25';
    if (age > 25 && age <= 55) return 'AGE_26_55';
    return 'OVER_56';
  }

  /**
   * Get age range for disease loading rates
   * @param birthDate Date of birth
   * @returns Age range string
   */
  private getAgeRangeForDisease(birthDate: Date): '10-25' | '26-55' | '56+' {
    const today = new Date();
    const birth = new Date(birthDate);
    const age = today.getFullYear() - birth.getFullYear();
    
    if (age <= 25) return '10-25';
    if (age > 25 && age <= 55) return '26-55';
    return '56+';
  }

  /**
   * Get BMI loading rate based on BMI category and age
   * @param bmiCategory BMI category
   * @param ageCategory Age category
   * @returns Loading rate percentage
   */
  private getBMILoadingRate(
    bmiCategory: string, 
    ageCategory: 'UNDER_10' | 'AGE_10_25' | 'AGE_26_55' | 'OVER_56'
  ): number {
    let category: 'UNDERWEIGHT' | 'NORMAL' | 'OVERWEIGHT' | 'OBESITY_I' | 'OBESITY_II' | 'OBESITY_III';
    
    if (bmiCategory === BMI_CATEGORIES.UNDERWEIGHT) category = 'UNDERWEIGHT';
    else if (bmiCategory === BMI_CATEGORIES.NORMAL) category = 'NORMAL';
    else if (bmiCategory === BMI_CATEGORIES.OVERWEIGHT) category = 'OVERWEIGHT';
    else if (bmiCategory === BMI_CATEGORIES.OBESITY_I) category = 'OBESITY_I';
    else if (bmiCategory === BMI_CATEGORIES.OBESITY_II) category = 'OBESITY_II';
    else category = 'OBESITY_III';
    
    return BMI_LOADING_RATES[ageCategory][category];
  }

  /**
   * Get social factors loading rate
   * @param isSmoker Whether the member is a smoker
   * @param isAlcoholic Whether the member consumes alcohol
   * @param ageCategory Age category
   * @returns Loading rate percentage
   */
  private getSocialLoadingRate(
    isSmoker: boolean, 
    isAlcoholic: boolean, 
    ageCategory: 'AGE_10_25' | 'AGE_26_55' | 'OVER_56'
  ): number {
    let rate = 0;
    
    if (isSmoker) {
      rate += SOCIAL_LOADING_RATES[ageCategory].SMOKER;
    }
    
    if (isAlcoholic) {
      rate += SOCIAL_LOADING_RATES[ageCategory].DRINKING;
    }
    
    return rate;
  }

  /**
   * Get disease loading rate
   * @param disease Disease name
   * @param ageRange Age range
   * @returns Loading rate percentage and risk level
   */
  private getDiseaseLoadingRate(
    disease: string, 
    ageRange: '10-25' | '26-55' | '56+'
  ): { loadingRate: number, riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH' } {
    // Check if the disease exists in our mapping, otherwise use 'None'
    const diseaseKey = Object.keys(DISEASE_RISK_LEVELS).includes(disease) ? disease : 'None';
    const diseaseInfo = DISEASE_RISK_LEVELS[diseaseKey as keyof typeof DISEASE_RISK_LEVELS];
    
    return {
      loadingRate: diseaseInfo.loadingRate[ageRange],
      riskLevel: diseaseInfo.risk as 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH',
    };
  }

  /**
   * Determine eligibility status based on risk factors
   * @param hasBMIRisk Has BMI risk
   * @param hasSocialRisk Has social risk
   * @param hasDiseaseRisk Has disease risk
   * @returns Eligibility status
   */
  private determineEligibilityStatus(
    hasBMIRisk: boolean,
    hasSocialRisk: boolean,
    hasDiseaseRisk: boolean,
  ): 'STANDARD' | 'SUB-STANDARD-I' | 'SUB-STANDARD-II' | 'SUB-STANDARD-III' | 'REJECTED' {
    this.logger.log(`Determining eligibility status with: BMI risk=${hasBMIRisk}, Social risk=${hasSocialRisk}, Disease risk=${hasDiseaseRisk}`);
    
    // STANDARD: No risks at all or only BMI risk
    if (!hasSocialRisk && !hasDiseaseRisk) {
      // This matches the "DITERIMA STANDARD" row in the table
      // Where only BMI can be Y and others must be N
      this.logger.log('Status determined: STANDARD (no social or disease risks)');
      return 'STANDARD';
    }
    
    // SUB-STANDARD-I: BMI risk + Social risk OR BMI risk + Disease risk (low severity)
    if (hasBMIRisk && ((hasSocialRisk && !hasDiseaseRisk) || (!hasSocialRisk && hasDiseaseRisk))) {
      // This matches the "DITERIMA SUB-STANDARD I" row in the table
      this.logger.log('Status determined: SUB-STANDARD-I (BMI + either social or disease risk)');
      return 'SUB-STANDARD-I';
    }
    
    // SUB-STANDARD-II: BMI risk + Disease risk (higher severity)
    if (hasBMIRisk && !hasSocialRisk && hasDiseaseRisk) {
      // This is for more severe disease cases
      this.logger.log('Status determined: SUB-STANDARD-II (BMI + higher severity disease risk)');
      return 'SUB-STANDARD-II';
    }
    
    // SUB-STANDARD-III: BMI risk + Social risk + Disease risk (moderate severity)
    if (hasBMIRisk && hasSocialRisk && hasDiseaseRisk) {
      this.logger.log('Status determined: SUB-STANDARD-III (all risks present)');
      return 'SUB-STANDARD-III';
    }
    
    // REJECTED: BMI risk + Social risk + Disease risk (high severity)
    // This would require additional severity checks that we don't have yet
    // For now, we'll use SUB-STANDARD-III as the highest risk category
    
    // Default case - should not reach here if all conditions are properly checked
    this.logger.warn('No eligibility status condition matched, defaulting to SUB-STANDARD-I');
    return 'SUB-STANDARD-I';
  }

  /**
   * Calculate eligibility for a member
   * @param member Member data
   * @returns Eligibility result
   */
  async calculateEligibility(member: Member): Promise<EligibilityResultDto> {
    try {
      this.logger.log(`Calculating eligibility for member ${member.member_id}`);
      this.logger.log(`Member data: height=${member.tinggi_cm}cm, weight=${member.berat_kg}kg, disease=${member.disease || 'None'}, smoker=${member.smoker}, alcoholic=${member.alcoholic}`);
      
      // Calculate BMI
      const bmiValue = this.calculateBMI(member.tinggi_cm, member.berat_kg);
      const bmiCategory = this.getBMICategory(bmiValue);
      this.logger.log(`BMI calculation: value=${bmiValue.toFixed(2)}, category=${bmiCategory}`);
      
      // Get age categories
      const ageCategory = this.getAgeCategory(member.dob);
      const ageRangeForDisease = this.getAgeRangeForDisease(member.dob);
      this.logger.log(`Age categories: ageCategory=${ageCategory}, ageRangeForDisease=${ageRangeForDisease}`);
      
      // Calculate loading rates
      const bmiLoadingRate = this.getBMILoadingRate(bmiCategory, ageCategory);
      this.logger.log(`BMI loading rate: ${bmiLoadingRate}%`);
      
      // Social factors
      const isSmoker = member.smoker === 'true';
      const isAlcoholic = member.alcoholic === 'true';
      const socialAgeCat = ageCategory === 'UNDER_10' ? 'AGE_10_25' : ageCategory;
      const socialLoadingRate = this.getSocialLoadingRate(isSmoker, isAlcoholic, socialAgeCat);
      this.logger.log(`Social factors: isSmoker=${isSmoker}, isAlcoholic=${isAlcoholic}, socialLoadingRate=${socialLoadingRate}%`);
      
      // Disease factors
      const diseaseInfo = this.getDiseaseLoadingRate(member.disease || 'None', ageRangeForDisease);
      const diseaseLoadingRate = diseaseInfo.loadingRate;
      const diseaseRiskLevel = diseaseInfo.riskLevel;
      this.logger.log(`Disease factors: disease=${member.disease || 'None'}, riskLevel=${diseaseRiskLevel}, loadingRate=${diseaseLoadingRate}%`);
      
      // Determine if there are risks
      const hasBMIRisk = bmiCategory !== BMI_CATEGORIES.NORMAL;
      const hasSocialRisk = isSmoker || isAlcoholic;
      const hasDiseaseRisk = diseaseRiskLevel !== 'LOW';
      this.logger.log(`Risk factors: hasBMIRisk=${hasBMIRisk}, hasSocialRisk=${hasSocialRisk}, hasDiseaseRisk=${hasDiseaseRisk}`);
      
      // Calculate total loading rate
      const totalLoadingRate = bmiLoadingRate + socialLoadingRate + diseaseLoadingRate;
      this.logger.log(`Total loading rate: ${totalLoadingRate}%`);
      
      // Determine eligibility status
      const status = this.determineEligibilityStatus(hasBMIRisk, hasSocialRisk, hasDiseaseRisk);
      this.logger.log(`Eligibility status: ${status}`);
      
      // Save evaluation to database
      try {
        await this.saveEvaluation(member.member_id, bmiCategory, status);
        this.logger.log(`Evaluation saved successfully for member ${member.member_id}`);
      } catch (evalError) {
        this.logger.warn(`Failed to save evaluation but continuing: ${evalError.message}`);
        // Continue even if saving evaluation fails
      }
      
      return {
        status,
        loadingRate: totalLoadingRate,
        details: {
          bmiCategory,
          bmiValue,
          bmiLoadingRate,
          socialFactors: {
            smoker: isSmoker,
            alcoholic: isAlcoholic,
            loadingRate: socialLoadingRate,
          },
          diseaseFactors: {
            hasRiskyDisease: hasDiseaseRisk,
            diseaseLoadingRate,
            diseaseRiskLevel,
          },
        },
      };
    } catch (error) {
      this.logger.error(`Error calculating eligibility: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Map eligibility status to database-compatible kelayakan value
   * @param status Eligibility status
   * @returns Database-compatible kelayakan value
   */
  private mapStatusToKelayakan(status: string): string {
    // Map our eligibility statuses to values allowed by the database constraint
    switch (status) {
      case 'STANDARD':
        return 'Standard';
      case 'SUB-STANDARD-I':
        return 'Sub-Standard I';
      case 'SUB-STANDARD-II':
        return 'Sub-Standard II';
      case 'SUB-STANDARD-III':
        return 'Sub-Standard III';
      case 'REJECTED':
        return 'Rejected';
      default:
        return 'Standard';
    }
  }

  /**
   * Save evaluation to database
   * @param memberId Member ID
   * @param bmiCategory BMI category
   * @param status Eligibility status
   */
  private async saveEvaluation(
    memberId: number, 
    bmiCategory: string, 
    status: string
  ): Promise<InsuranceEvaluation> {
    try {
      // Map the status to a database-compatible value
      const kelayakanValue = this.mapStatusToKelayakan(status);
      
      this.logger.log(`Saving evaluation for member ${memberId} with kelayakan: ${kelayakanValue}`);
      
      const evaluation = this.evaluationsRepository.create({
        member_id: memberId,
        bmi_kategori: bmiCategory,
        kelayakan: kelayakanValue,
        catatan: `Evaluated on ${new Date().toISOString().split('T')[0]}`,
      });
      
      return this.evaluationsRepository.save(evaluation);
    } catch (error) {
      this.logger.error(`Error saving evaluation: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get eligibility for a member by ID
   * @param memberId Member ID
   * @returns Eligibility result
   */
  async getEligibilityById(memberId: number): Promise<EligibilityResultDto> {
    try {
      this.logger.log(`Getting eligibility for member ID: ${memberId}`);
      
      // Get member data
      const member = await this.membersService.getMemberById(memberId);
      
      if (!member) {
        this.logger.error(`Member with ID ${memberId} not found`);
        throw new NotFoundException(`Member with ID ${memberId} not found`);
      }
      
      // Validate required fields for eligibility calculation
      if (!member.tinggi_cm || !member.berat_kg) {
        this.logger.error(`Member ${memberId} missing required height or weight data`);
        throw new BadRequestException(`Member ${memberId} is missing required height or weight data for eligibility calculation`);
      }
      
      // Calculate eligibility
      return this.calculateEligibility(member);
    } catch (error) {
      this.logger.error(`Error getting eligibility for member ${memberId}: ${error.message}`, error.stack);
      throw error;
    }
  }
}
