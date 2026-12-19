import { v2 as cloudinary } from 'cloudinary';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

let lastConfigSignature = '';

function getCloudinaryEnv() {
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() || '',
    apiKey: process.env.CLOUDINARY_API_KEY?.trim() || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || '',
    folder: process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || 'fedex-logistics',
  };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryEnv();
  return Boolean(cloudName && apiKey && apiSecret);
}

function ensureConfigured(): { folder: string } {
  const { cloudName, apiKey, apiSecret, folder } = getCloudinaryEnv();
  const signature = `${cloudName}:${apiKey}:${apiSecret ? '1' : '0'}`;
  if (signature !== lastConfigSignature) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    lastConfigSignature = signature;
  }
  return { folder };
}

export function validateImageDataUrl(dataUrl: string): { mimeType: string; sizeBytes: number } {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    throw new Error('Invalid image format. Please upload a PNG, JPG, WebP, or GIF image.');
  }
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Malformed image data.');
  }
  const mimeType = match[1].toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error('Unsupported image type. Allowed types: JPG, PNG, WebP, GIF.');
  }
  const base64Data = match[2];
  const sizeBytes = Math.floor((base64Data.length * 3) / 4);
  if (sizeBytes > MAX_IMAGE_BYTES) {
    throw new Error('Image is too large. Maximum allowed size is 5 MB.');
  }
  return { mimeType, sizeBytes };
}

export interface UploadResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'inline';
  format?: string;
}

export async function uploadImageDataUrl(dataUrl: string, subfolder?: string): Promise<UploadResult> {
  validateImageDataUrl(dataUrl);

  if (!isCloudinaryConfigured()) {
    return {
      url: dataUrl,
      publicId: '',
      provider: 'inline',
    };
  }

  const { folder } = ensureConfigured();
  const safeSubfolder = subfolder ? subfolder.replace(/[^a-zA-Z0-9_-]/g, '') : 'shipments';
  const targetFolder = `${folder}/${safeSubfolder}`;

  const result = await cloudinary.uploader.upload(dataUrl, {
    folder: targetFolder,
    resource_type: 'image',
    transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto' }],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    provider: 'cloudinary',
    format: result.format,
  };
}

export function isSafeImageUrl(url: string | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
