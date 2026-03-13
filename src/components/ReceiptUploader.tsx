"use client";

import { useRef, useState, useCallback } from "react";

interface Props {
  onImageSelect: (
    imageBase64: string,
    mediaType: string,
    previewUrl: string
  ) => void;
}

const ACCEPTED_TYPES: Record<string, string> = {
  "image/jpeg": "image/jpeg",
  "image/jpg": "image/jpeg",
  "image/png": "image/png",
  "image/gif": "image/gif",
  "image/webp": "image/webp",
};

export default function ReceiptUploader({ onImageSelect }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(
    (file: File) => {
      const mediaType = ACCEPTED_TYPES[file.type];
      if (!mediaType) {
        alert("지원하지 않는 이미지 형식입니다. (JPEG, PNG, GIF, WebP 지원)");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        // result is "data:image/jpeg;base64,xxxx..."
        const base64 = result.split(",")[1];
        const previewUrl = result;
        onImageSelect(base64, mediaType, previewUrl);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  return (
    <div className="space-y-4">
      {/* Drag & Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative bg-white rounded-2xl shadow-lg border-2 border-dashed transition-all cursor-pointer
          flex flex-col items-center justify-center p-12 gap-4
          ${isDragging
            ? "border-indigo-500 bg-indigo-50"
            : "border-gray-200 hover:border-indigo-400 hover:bg-gray-50"
          }
        `}
      >
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
            isDragging ? "bg-indigo-100" : "bg-gray-100"
          }`}
        >
          <svg
            className={`w-8 h-8 ${isDragging ? "text-indigo-500" : "text-gray-400"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>

        <div className="text-center">
          <p className="font-semibold text-gray-700 text-lg">
            {isDragging ? "여기에 놓으세요" : "영수증 이미지 업로드"}
          </p>
          <p className="text-sm text-gray-400 mt-1">
            클릭하거나 드래그하여 파일을 선택하세요
          </p>
          <p className="text-xs text-gray-300 mt-2">
            JPEG, PNG, GIF, WebP 지원
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400 font-medium">또는</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Camera button */}
      <button
        onClick={() => cameraInputRef.current?.click()}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-3 cursor-pointer"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        카메라로 촬영
      </button>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
