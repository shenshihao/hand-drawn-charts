/**
 * OCR Parser using Tesseract.js
 * Extract text from images
 */

import Tesseract from 'tesseract.js';

/**
 * Extract text from image file
 * @param {File} file - Image file
 * @param {Function} onProgress - Progress callback (0-100)
 * @returns {Promise<string>} Extracted text
 */
export async function extractTextFromImage(file, onProgress = null) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      const imageData = e.target.result;

      try {
        const result = await Tesseract.recognize(
          imageData,
          'eng+chi_sim', // English + Simplified Chinese
          {
            logger: (m) => {
              if (m.status === 'recognizing text' && onProgress) {
                onProgress(Math.round(m.progress * 100));
              }
            }
          }
        );

        resolve(result.data.text);
      } catch (error) {
        reject(new Error(`OCR 识别失败: ${error.message}`));
      }
    };

    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
}

/**
 * Check if file is an image
 * @param {File} file
 * @returns {boolean}
 */
export function isImageFile(file) {
  return file.type.startsWith('image/');
}

/**
 * Supported image formats
 */
export const SUPPORTED_IMAGE_FORMATS = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];

/**
 * Validate image file
 * @param {File} file
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateImageFile(file) {
  if (!isImageFile(file)) {
    return { valid: false, error: '请上传图片文件' };
  }

  if (!SUPPORTED_IMAGE_FORMATS.includes(file.type)) {
    return { valid: false, error: '不支持的图片格式，请上传 JPG、PNG、GIF 或 WebP' };
  }

  // 10MB limit
  if (file.size > 10 * 1024 * 1024) {
    return { valid: false, error: '图片文件过大，请上传小于 10MB 的图片' };
  }

  return { valid: true };
}