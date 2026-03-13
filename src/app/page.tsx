"use client";

import { useState, useCallback } from "react";
import ReceiptUploader from "@/components/ReceiptUploader";
import ReceiptResult from "@/components/ReceiptResult";
import type { ReceiptData } from "@/types/receipt";

export default function Home() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageSelect = useCallback(
    async (imageBase64: string, mediaType: string, preview: string) => {
      setPreviewUrl(preview);
      setError(null);
      setReceiptData(null);
      setIsAnalyzing(true);

      try {
        const response = await fetch("/api/analyze-receipt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64, mediaType }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "분석에 실패했습니다.");
        }

        setReceiptData(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  const handleReset = () => {
    setReceiptData(null);
    setError(null);
    setPreviewUrl(null);
    setIsAnalyzing(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg">
            <svg
              className="w-9 h-9 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            영수증 스캐너
          </h1>
          <p className="text-gray-600">
            영수증을 촬영하거나 업로드하면 AI가 자동으로 내용을 분석합니다
          </p>
        </div>

        {/* Upload Area */}
        {!receiptData && !isAnalyzing && !error && (
          <ReceiptUploader onImageSelect={handleImageSelect} />
        )}

        {/* Analyzing State */}
        {isAnalyzing && (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            {previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="영수증 미리보기"
                className="w-full max-h-64 object-contain rounded-xl mb-6 border border-gray-100"
              />
            )}
            <div className="flex flex-col items-center gap-3">
              <div className="relative w-14 h-14">
                <div className="w-14 h-14 border-4 border-indigo-200 rounded-full" />
                <div className="w-14 h-14 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute inset-0" />
              </div>
              <p className="text-gray-700 font-medium">AI가 영수증을 분석 중...</p>
              <p className="text-sm text-gray-400">
                업체명, 날짜, 금액 등을 추출하고 있습니다
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
              <svg
                className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="font-medium text-red-800">분석 실패</p>
                <p className="text-sm text-red-600 mt-1">{error}</p>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="mt-4 w-full py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* Result */}
        {receiptData && (
          <ReceiptResult
            data={receiptData}
            previewUrl={previewUrl}
            onReset={handleReset}
          />
        )}

        {/* Privacy notice */}
        {!receiptData && !isAnalyzing && !error && (
          <div className="mt-6 flex items-center gap-2 justify-center text-sm text-gray-400">
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            이미지는 분석 후 저장되지 않습니다
          </div>
        )}
      </div>
    </main>
  );
}
