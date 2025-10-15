/**
 * Interface for face detection results
 */
export interface FaceDetectionResult {
  /**
   * Array of detected faces
   */
  faces: DetectedFace[];
  
  /**
   * Original image dimensions
   */
  imageDimensions: {
    width: number;
    height: number;
  };
}

/**
 * Interface representing a detected face
 */
export interface DetectedFace {
  /**
   * Bounding box of the face
   */
  boundingBox: {
    topLeft: [number, number];
    bottomRight: [number, number];
  };
  
  /**
   * Landmarks detected on the face (eyes, nose, mouth)
   */
  landmarks?: {
    positions: Array<[number, number]>;
    names: string[];
  };
  
  /**
   * Confidence score of the detection (0-1)
   */
  confidence: number;
}
