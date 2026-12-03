'use client';

import { useState } from 'react';
import { uploadImage, deleteImage, getImageUrl } from '@/lib/storage';

/**
 * Reusable image upload component for Supabase Storage.
 *
 * Example usage in a product form:
 *   <ImageUploader
 *     folder="products"
 *     value={product.image}
 *     onChange={(path, url) => setProduct({...product, image: path})}
 *     preview={getImageUrl(product.image)}
 *   />
 *
 * @param {Object} props
 * @param {string} props.folder - Folder inside the bucket (e.g. "products", "avatars", "brands")
 * @param {string} [props.value] - Current stored file path
 * @param {Function} props.onChange - Called with (path, publicUrl) after upload
 * @param {Function} [props.onDelete] - Called with path after deletion
 * @param {boolean} [props.multiple=false] - Allow multiple files
 * @param {string} [props.accept='image/*'] - Accepted file types
 * @param {number} [props.maxSizeMB=5] - Max file size in MB
 * @returns {JSX.Element}
 */
export default function ImageUploader({
  folder = 'products',
  value,
  onChange,
  onDelete,
  multiple = false,
  accept = 'image/*',
  maxSizeMB = 5,
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const maxBytes = maxSizeMB * 1024 * 1024;

  const handleChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError(null);
    const file = files[0];

    // Validate size
    if (file.size > maxBytes) {
      setError(`File is too large (max ${maxSizeMB}MB).`);
      return;
    }

    // Validate type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }

    setUploading(true);
    setProgress(0);

    const { path, url, error: uploadError } = await uploadImage(file, {
      folder,
    });

    setUploading(false);

    if (uploadError) {
      setError(uploadError.message || 'Upload failed.');
      return;
    }

    if (onChange) onChange(path, url);
  };

  const handleRemove = () => {
    if (value) {
      deleteImage(value).then(({ error: delError }) => {
        if (delError) console.error('Delete failed:', delError.message);
      });
      if (onDelete) onDelete(value);
    }
  };

  const previewUrl = value ? getImageUrl(value) : null;

  return (
    <div className="image-uploader space-y-3">
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
      )}

      {/* Preview of current image */}
      {previewUrl && (
        <div className="relative group">
          <img
            src={previewUrl}
            alt="Preview"
            className="w-32 h-32 object-cover rounded border border-gray-300 dark:border-gray-600"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
            title="Remove"
          >
            &times;
          </button>
        </div>
      )}

      {/* File input */}
      <label className="block">
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          disabled={uploading}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-gray-800 dark:file:text-blue-400"
        />
      </label>

      {uploading && (
        <>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Uploading...</p>
        </>
      )}
    </div>
  );
}
