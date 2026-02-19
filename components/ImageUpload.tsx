"use client";

import { useState } from "react";

interface ImageUploadProps {
  bucket: "avatars" | "quests" | "npcs" | "venues" | "items";
  currentImageUrl?: string;
  onImageUploaded: (url: string) => void;
  label?: string;
  className?: string;
}

export function ImageUpload({
  bucket,
  currentImageUrl,
  onImageUploaded,
  label = "Upload Image",
  className = "",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | undefined>(currentImageUrl);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      return;
    }

    setError(null);
    setUploading(true);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload to backend
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `http://localhost:3000/api/storage/upload/${bucket}`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Upload failed");
      }

      const data = await response.json();
      onImageUploaded(data.url);
      setPreview(data.url);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err instanceof Error ? err.message : "Upload failed");
      setPreview(currentImageUrl);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>

      <div className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
        <img
          src={preview || "/avatar-placeholder.svg"}
          alt={preview ? "Preview" : "Placeholder"}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={uploading}
          className="block w-full text-sm text-gray-500 dark:text-gray-400
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            dark:file:bg-blue-900 dark:file:text-blue-200
            hover:file:bg-blue-100 dark:hover:file:bg-blue-800
            disabled:opacity-50 disabled:cursor-not-allowed"
        />
        {uploading && (
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Uploading...
          </span>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <p className="text-xs text-gray-500 dark:text-gray-400">
        Max file size: 5MB. Accepted formats: JPG, PNG, GIF, WebP, SVG
      </p>
    </div>
  );
}
