'use client';

import { useCallback, useState } from 'react';
import { ErrorCode, useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  disabled?: boolean;
}

const LARGE_FILE_THRESHOLD = 10 * 1024 * 1024; // 10MB

export default function ImageUploader({ onImageSelected, disabled }: ImageUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      onImageSelected(file);
    }
  }, [onImageSelected]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'image/gif': ['.gif'],
      'image/avif': ['.avif'],
    },
    maxFiles: 1,
    disabled,
  });

  // Surplus files from a multi-file drop are ignored on purpose (the first
  // valid file is used), so only wrong-type rejections are worth reporting.
  const unsupportedFiles = fileRejections
    .filter(({ errors }) => errors.some((e) => e.code === ErrorCode.FileInvalidType))
    .map(({ file }) => file.name);

  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
        transition-all duration-200
        ${isDragActive
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
          : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4">
        {isDragActive ? (
          <>
            <Upload className="w-16 h-16 text-blue-500" />
            <p className="text-lg font-medium text-blue-600 dark:text-blue-400">
              Drop your image here
            </p>
          </>
        ) : (
          <>
            <ImageIcon className="w-16 h-16 text-gray-400" />
            <div>
              <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                Drag & drop an image here, or click to select
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Supports: JPEG, PNG, WebP, GIF, AVIF
              </p>
            </div>
          </>
        )}
      </div>

      {unsupportedFiles.length > 0 && (
        <div
          role="alert"
          onClick={(e) => e.stopPropagation()}
          className="mt-3 flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md"
        >
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-800 dark:text-red-300">
            <span className="rr-mask">{unsupportedFiles.join(', ')}</span> {unsupportedFiles.length === 1 ? "isn't a" : "aren't"} supported image
            {unsupportedFiles.length === 1 ? '' : 's'}. Use JPEG, PNG, WebP, GIF, or AVIF.
          </p>
        </div>
      )}

      {/* Large file warning */}
      {selectedFile && selectedFile.size > LARGE_FILE_THRESHOLD && (
        <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            Larger images may take longer to process
          </p>
        </div>
      )}
    </div>
  );
}
