/**
 * Interface for face recognition results
 */
export interface FaceRecognitionResult {
  /**
   * Whether the faces match
   */
  match: boolean;
  
  /**
   * Similarity score between the faces (0-1)
   */
  similarity: number;
  
  /**
   * Confidence level of the match (0-1)
   */
  confidence: number;
}
