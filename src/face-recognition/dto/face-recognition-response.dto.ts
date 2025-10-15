import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for face recognition response
 */
export class FaceRecognitionResponseDto {
  /**
   * Whether the operation was successful
   */
  @ApiProperty({
    description: 'Whether the operation was successful',
    example: true,
  })
  success: boolean;
  
  /**
   * Whether the faces match
   */
  @ApiPropertyOptional({
    description: 'Whether the faces match',
    example: true,
  })
  match?: boolean;
  
  /**
   * Similarity score between the faces (0-1)
   */
  @ApiPropertyOptional({
    description: 'Similarity score between the faces (0-1)',
    example: 0.87,
    minimum: 0,
    maximum: 1,
  })
  similarity?: number;
  
  /**
   * Confidence level of the match (0-1)
   */
  @ApiPropertyOptional({
    description: 'Confidence level of the match (0-1)',
    example: 0.92,
    minimum: 0,
    maximum: 1,
  })
  confidence?: number;
  
  /**
   * Error message if any
   */
  @ApiPropertyOptional({
    description: 'Error message if the operation failed',
    example: 'Failed to compare faces',
  })
  error?: string;
  
  /**
   * Processing time in milliseconds
   */
  @ApiPropertyOptional({
    description: 'Processing time in milliseconds',
    example: 450,
  })
  processingTime?: number;
}
