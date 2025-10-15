import * as dotenv from 'dotenv';

// Load environment variables directly in this file
dotenv.config();

/**
 * Face++ API configuration
 */
export const facePPConfig = {
  /**
   * Face++ API key
   * Replace with your actual API key from Face++
   */
  apiKey: process.env.FACEPP_API_KEY || 'YOUR_FACE_PLUS_PLUS_API_KEY',
  
  /**
   * Face++ API secret
   * Replace with your actual API secret from Face++
   */
  apiSecret: process.env.FACEPP_API_SECRET || 'YOUR_FACE_PLUS_PLUS_API_SECRET',
  
  /**
   * Face++ API endpoint for face comparison
   */
  endpoint: 'https://api-us.faceplusplus.com/facepp/v3/compare'
};
