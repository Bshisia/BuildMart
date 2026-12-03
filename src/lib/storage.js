import { createClient } from './supabase';

const BUCKET_NAME = process.env.NEXT_PUBLIC_STORAGE_BUCKET || 'images';

/**
 * Get the Supabase browser client.
 */
function getSupabase() {
  return createClient();
}

/**
 * Generate a unique file name for an upload.
 * @param {File} file - The file being uploaded
 * @param {string} [folder] - Optional folder prefix inside the bucket
 * @returns {string} Unique file path, e.g. "products/20240101-abc123.jpg"
 */
export function generateFileName(file, folder = '') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 9);
  const ext = file.name.split('.').pop();
  const baseName = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40);
  const folderPrefix = folder ? `${folder}/` : '';
  return `${folderPrefix}${timestamp}-${random}-${baseName}.${ext}`;
}

/**
 * Upload an image file to the Supabase Storage bucket.
 * @param {File} file - The file to upload
 * @param {Object} options
 * @param {string} [options.folder] - Folder inside the bucket (e.g. "products", "avatars", "brands")
 * @param {string} [options.filePath] - Custom file path (overrides folder + auto name)
 * @param {boolean} [options.upsert=false] - Whether to overwrite an existing file
 * @returns {Promise<{ path: string, url: string, error: Error | null }>}
 */
export async function uploadImage(file, options = {}) {
  const { folder, filePath, upsert = false } = options;
  const supabase = getSupabase();

  const path = filePath || generateFileName(file, folder);

  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, file, {
        cacheControl: '3600',
        upsert,
        contentType: file.type,
      });

    if (error) throw error;

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);

    return {
      path,
      url: data.publicUrl,
      error: null,
    };
  } catch (err) {
    return { path: null, url: null, error: err };
  }
}

/**
 * Get the public URL for an image stored in the bucket.
 * @param {string} path - The file path in the bucket
 * @returns {string} Public URL
 */
export function getImageUrl(path) {
  if (!path) return '';
  // If it's already a full URL, return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const supabase = getSupabase();
  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Delete an image from the bucket.
 * @param {string|string[]} path - File path(s) to delete
 * @returns {Promise<{ success: boolean, error: Error | null }>}
 */
export async function deleteImage(path) {
  const paths = Array.isArray(path) ? path : [path];
  const supabase = getSupabase();

  try {
    const { error } = await supabase.storage.from(BUCKET_NAME).remove(paths);
    if (error) throw error;
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err };
  }
}

/**
 * List files in the bucket (optionally within a folder).
 * @param {Object} options
 * @param {string} [options.folder] - Folder prefix to filter by
 * @param {number} [options.limit=100]
 * @param {number} [options.offset=0]
 * @returns {Promise<{ files: Array, error: Error | null }>}
 */
export async function listImages({ folder = '', limit = 100, offset = 0 } = {}) {
  const supabase = getSupabase();

  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list(folder, {
        limit,
        offset,
        sortBy: { column: 'name', order: 'asc' },
      });

    if (error) throw error;

    const files = (data || []).map((file) => ({
      name: file.name,
      path: folder ? `${folder}/${file.name}` : file.name,
      url: getImageUrl(folder ? `${folder}/${file.name}` : file.name),
      metadata: file.metadata,
      createdAt: file.created_at,
      updatedAt: file.updated_at,
    }));

    return { files, error: null };
  } catch (err) {
    return { files: [], error: err };
  }
}

export { BUCKET_NAME };
