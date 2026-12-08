export interface CompressedImageResult {
  dataUrl: string;
  sizeKb: number;
}

/**
 * Compresses an uploaded image file to <= maxSizeKb (default 50 KB)
 * using an HTML5 canvas scaled down to passport thumbnail dimensions.
 */
export function compressImageToLimit(
  file: File,
  maxSizeKb = 50,
  maxDim = 320
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const targetW = Math.max(80, Math.round(img.width * ratio));
        const targetH = Math.max(80, Math.round(img.height * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        let quality = 0.85;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length * 0.75 > maxSizeKb * 1024 && quality > 0.25) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        const sizeKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
        resolve({ dataUrl, sizeKb });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
