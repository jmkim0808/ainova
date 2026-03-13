'use client';

import Link from 'next/link';
import { Report } from '@/types/report';

interface ReportCardProps {
  report: Report;
  onDelete?: (id: string) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const statusLabel: Record<string, string> = {
  pending: '대기 중',
  generating: '생성 중',
  completed: '완료',
  failed: '실패',
};

const statusClass: Record<string, string> = {
  pending: 'badge-pending',
  generating: 'badge-generating',
  completed: 'badge-completed',
  failed: 'badge-failed',
};

export default function ReportCard({ report, onDelete }: ReportCardProps) {
  return (
    <div className="report-card">
      <div className="report-card-header">
        <div>
          <h3 className="report-employee">{report.employeeName}</h3>
          <p className="report-date">{formatDate(report.generatedAt)}</p>
        </div>
        <div className="report-meta">
          <span className={`status-badge ${statusClass[report.status]}`}>
            {statusLabel[report.status]}
          </span>
          <span className="type-badge">
            {report.reportType === 'manual' ? '수동' : '정기'}
          </span>
        </div>
      </div>

      <div className="report-keywords">
        {report.keywords.map((kw, i) => (
          <span key={i} className="keyword-badge">
            {kw}
          </span>
        ))}
      </div>

      {report.overallSummary && (
        <p className="report-summary">{report.overallSummary}</p>
      )}

      {report.status === 'failed' && report.error && (
        <p className="report-error">오류: {report.error}</p>
      )}

      <div className="report-card-footer">
        <span className="sections-count">
          {report.sections.length > 0 ? `${report.sections.length}개 키워드 분석` : ''}
        </span>
        <div className="card-actions">
          {report.status === 'completed' && (
            <Link href={`/reports/${report.id}`} className="btn btn-primary btn-sm">
              보고서 보기
            </Link>
          )}
          {onDelete && (
            <button
              onClick={() => {
                if (confirm('이 보고서를 삭제하시겠습니까?')) {
                  onDelete(report.id);
                }
              }}
              className="btn btn-danger btn-sm"
            >
              삭제
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
