"use client";

import type { ReceiptData } from "@/types/receipt";

interface Props {
  data: ReceiptData;
  previewUrl: string | null;
  onReset: () => void;
}

function formatCurrency(amount: number | null): string {
  if (amount === null) return "-";
  return amount.toLocaleString("ko-KR") + "원";
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  if (!value) return null;
  return (
    <div className="flex justify-between items-start py-3 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 font-medium min-w-0 flex-shrink-0 mr-4">
        {label}
      </span>
      <span className="text-sm text-gray-800 text-right break-all">{value}</span>
    </div>
  );
}

export default function ReceiptResult({ data, previewUrl, onReset }: Props) {
  const hasItems = data.items && data.items.length > 0;

  return (
    <div className="space-y-4">
      {/* Preview thumbnail */}
      {previewUrl && (
        <div className="bg-white rounded-2xl shadow-lg p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="분석된 영수증"
            className="w-full max-h-48 object-contain rounded-xl border border-gray-100"
          />
        </div>
      )}

      {/* Main info card */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Business name header */}
        <div className="bg-indigo-600 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-indigo-200 text-xs font-medium uppercase tracking-wide">
                업체명
              </p>
              <p className="text-white font-bold text-xl truncate">
                {data.businessName || "알 수 없음"}
              </p>
            </div>
          </div>
        </div>

        {/* Basic info */}
        <div className="px-6 py-2">
          <InfoRow
            label="날짜"
            value={
              data.date
                ? data.time
                  ? `${data.date} ${data.time}`
                  : data.date
                : null
            }
          />
          <InfoRow label="결제 수단" value={data.paymentMethod} />
          <InfoRow label="영수증 번호" value={data.receiptNumber} />
          <InfoRow label="주소" value={data.address} />
          <InfoRow label="전화번호" value={data.phone} />
        </div>
      </div>

      {/* Items */}
      {hasItems && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <svg
                className="w-4 h-4 text-indigo-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              구매 항목
            </h3>
          </div>
          <div className="px-6 py-2">
            {data.items.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0"
              >
                <div className="min-w-0 flex-1 mr-4">
                  <p className="text-sm text-gray-800 font-medium truncate">
                    {item.name}
                  </p>
                  {item.quantity !== null && item.quantity > 1 && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      수량: {item.quantity}
                    </p>
                  )}
                </div>
                <span className="text-sm font-semibold text-gray-700 flex-shrink-0">
                  {formatCurrency(item.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Total card */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <svg
              className="w-4 h-4 text-indigo-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            금액
          </h3>
        </div>
        <div className="px-6 py-2">
          {data.subtotal !== null && data.subtotal !== data.total && (
            <div className="flex justify-between items-center py-3 border-b border-gray-50">
              <span className="text-sm text-gray-500">소계</span>
              <span className="text-sm text-gray-700">
                {formatCurrency(data.subtotal)}
              </span>
            </div>
          )}
          {data.tax !== null && (
            <div className="flex justify-between items-center py-3 border-b border-gray-50">
              <span className="text-sm text-gray-500">세금 / 부가세</span>
              <span className="text-sm text-gray-700">
                {formatCurrency(data.tax)}
              </span>
            </div>
          )}
          <div className="flex justify-between items-center py-4">
            <span className="font-bold text-gray-900 text-base">합계</span>
            <span className="font-bold text-indigo-600 text-xl">
              {formatCurrency(data.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={onReset}
          className="flex-1 py-4 bg-white text-indigo-600 font-semibold rounded-2xl shadow-lg hover:bg-gray-50 transition-colors border border-indigo-100 cursor-pointer"
        >
          새 영수증 스캔
        </button>
        <button
          onClick={() => {
            const text = buildExportText(data);
            navigator.clipboard
              .writeText(text)
              .then(() => alert("클립보드에 복사되었습니다."))
              .catch(() => alert("복사에 실패했습니다."));
          }}
          className="flex-1 py-4 bg-indigo-600 text-white font-semibold rounded-2xl shadow-lg hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          텍스트 복사
        </button>
      </div>
    </div>
  );
}

function buildExportText(data: ReceiptData): string {
  const lines: string[] = [];
  if (data.businessName) lines.push(`업체명: ${data.businessName}`);
  if (data.date) lines.push(`날짜: ${data.date}${data.time ? " " + data.time : ""}`);
  if (data.address) lines.push(`주소: ${data.address}`);
  if (data.phone) lines.push(`전화: ${data.phone}`);
  if (data.receiptNumber) lines.push(`영수증 번호: ${data.receiptNumber}`);

  if (data.items && data.items.length > 0) {
    lines.push("\n[구매 항목]");
    data.items.forEach((item) => {
      const qty = item.quantity ? ` x${item.quantity}` : "";
      const price = item.price !== null ? ` ${item.price.toLocaleString("ko-KR")}원` : "";
      lines.push(`- ${item.name}${qty}${price}`);
    });
  }

  lines.push("");
  if (data.subtotal !== null) lines.push(`소계: ${data.subtotal.toLocaleString("ko-KR")}원`);
  if (data.tax !== null) lines.push(`세금: ${data.tax.toLocaleString("ko-KR")}원`);
  if (data.total !== null) lines.push(`합계: ${data.total.toLocaleString("ko-KR")}원`);
  if (data.paymentMethod) lines.push(`결제: ${data.paymentMethod}`);

  return lines.join("\n");
}
