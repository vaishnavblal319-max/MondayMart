export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_STORED_DATA_URL_CHARS = 450000;

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageToDataUrl(file) {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (typeof rawDataUrl !== 'string') {
    throw new Error('Unsupported file content.');
  }
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || rawDataUrl.length <= 180000) {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || maxDim) * scale));
        const height = Math.max(1, Math.round((img.height || maxDim) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (compressed.length > MAX_STORED_DATA_URL_CHARS) {
          compressed = canvas.toDataURL('image/jpeg', 0.5);
        }
        resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
