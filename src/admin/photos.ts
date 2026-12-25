// The same limits are set in the database, which has the last word.
const EXTENSIONS: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const PHOTO_TYPES = Object.keys(EXTENSIONS);
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export function checkPhoto(photo: Pick<File, 'type' | 'size'>): string | undefined {
  if (!EXTENSIONS[photo.type]) return 'Choose a JPG, PNG or WebP photo.';
  if (photo.size > MAX_PHOTO_BYTES) return 'Choose a photo of 5 MB or less.';
  return undefined;
}

/** A new random name every time, so an old photo is never shown from a cache. */
export function makePhotoPath(productId: string, photo: Pick<File, 'type'>): string {
  return `${productId}/${crypto.randomUUID()}.${EXTENSIONS[photo.type]}`;
}
