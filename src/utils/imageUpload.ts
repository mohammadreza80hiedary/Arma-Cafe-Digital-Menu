export async function optimizePhotoBeforeUpload(
  file: File,
): Promise<{ blob: Blob; filename: string }> {
  // Only compress large raster photos (JPEG/PNG/WebP > 1.2 MB) so mobile uploads are fast & reliable
  const isCompressible =
    file.type === 'image/jpeg' ||
    file.type === 'image/png' ||
    file.type === 'image/webp';

  if (!isCompressible || file.size <= 1.2 * 1024 * 1024) {
    return { blob: file, filename: file.name || 'photo.jpg' };
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('load failed'));
      el.src = objectUrl;
    });
    URL.revokeObjectURL(objectUrl);

    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { blob: file, filename: file.name };
    }
    ctx.drawImage(img, 0, 0, width, height);

    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.86),
    );

    if (outBlob && outBlob.size > 0 && outBlob.size < file.size) {
      const base = file.name.replace(/\.[^.]+$/, '') || 'arma-photo';
      return { blob: outBlob, filename: `${base}.jpg` };
    }
  } catch {
    // Fall back to original file
  }
  return { blob: file, filename: file.name || 'photo.jpg' };
}
