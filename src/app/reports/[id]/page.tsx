'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import { Report } from '@/types/report';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ReportDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/reports?id=${id}`)
      .then((r) => r.json())
      .then((res) => {
        setReport(res.data ?? null);
        setLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('이 보고서를 삭제하시겠습니까?')) return;
    await fetch(`/api/reports?id=${id}`, { method: 'DELETE' });
    router.push('/reports');
  };

  if (loading) {
    return (
      <>
        <Header title="보고서 상세" />
        <div className="app-content">
          <div className="empty-state">
            <div
              className="spinner"
              style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--gray-200)', width: 32, height: 32 }}
            />
          </div>
        </div>
      </>
    );
  }

  if (!report) {
    return (
      <>
        <Header title="보고서 상세" />
        <div className="app-content">
          <div className="empty-state">
            <span className="empty-icon">❌</span>
            <p className="empty-title">보고서를 찾을 수 없습니다</p>
            <Link href="/reports" className="btn btn-primary">
              보고서 목록으로
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title={`${report.employeeName} 보고서`}
        subtitle={formatDate(report.generatedAt)}
        action={
          <div className="header-action">
            <Link href="/reports" className="btn btn-secondary">
              목록으로
            </Link>
            <button className="btn btn-danger" onClick={handleDelete}>
              삭제
            </button>
          </div>
        }
      />
      <div className="app-content">
        {/* Report Meta */}
        <div className="card" style={{ padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 8 }}>분석 키워드</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {report.keywords.map((kw, i) => (
                  <span key={i} className="keyword-badge">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: 13, color: 'var(--gray-500)' }}>생성 시각</p>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--gray-900)', marginTop: 2 }}>
                {formatDate(report.generatedAt)}
              </p>
            </div>
          </div>

          {report.overallSummary && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--gray-200)' }}>
              <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 8 }}>전체 요약</p>
              <p style={{ fontSize: 14, color: 'var(--gray-700)', lineHeight: 1.7 }}>
                {report.overallSummary}
              </p>
            </div>
          )}
        </div>

        {/* Sections */}
        {report.sections.map((section, idx) => (
          <div key={idx} className="report-detail-section">
            <h2 className="section-keyword">
              <span className="keyword-badge" style={{ fontSize: 16, padding: '4px 14px' }}>
                {section.keyword}
              </span>
            </h2>

            <div className="section-summary">{section.summary}</div>

            <div className="grid-3">
              {section.keyPoints.length > 0 && (
                <div className="sub-section">
                  <p className="sub-section-title">핵심 포인트</p>
                  <ul className="bullet-list">
                    {section.keyPoints.map((point, i) => (
                      <li key={i}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}

              {section.trends.length > 0 && (
                <div className="sub-section">
                  <p className="sub-section-title">업계 트렌드</p>
                  <ul className="bullet-list">
                    {section.trends.map((trend, i) => (
                      <li key={i}>{trend}</li>
                    ))}
                  </ul>
                </div>
              )}

              {section.recommendations.length > 0 && (
                <div className="sub-section">
                  <p className="sub-section-title">업무 추천사항</p>
                  <ul className="bullet-list">
                    {section.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
