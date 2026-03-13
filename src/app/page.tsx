'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import ReportCard from '@/components/ReportCard';
import { Employee } from '@/types/employee';
import { Report } from '@/types/report';

export default function Dashboard() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/employees').then((r) => r.json()),
      fetch('/api/reports').then((r) => r.json()),
    ]).then(([empRes, repRes]) => {
      setEmployees(empRes.data ?? []);
      setReports(repRes.data ?? []);
      setLoading(false);
    });
  }, []);

  const handleDeleteReport = async (id: string) => {
    await fetch(`/api/reports?id=${id}`, { method: 'DELETE' });
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  const completedReports = reports.filter((r) => r.status === 'completed').length;
  const recentReports = reports.slice(0, 6);

  return (
    <>
      <Header
        title="대시보드"
        subtitle="직원 AI 리서치 보고 현황을 확인하세요"
      />
      <div className="app-content">
        {loading ? (
          <div className="empty-state">
            <div
              className="spinner"
              style={{
                borderTopColor: 'var(--primary)',
                borderColor: 'var(--gray-200)',
                width: 32,
                height: 32,
              }}
            />
            <p style={{ marginTop: 16, color: 'var(--gray-500)' }}>로딩 중...</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid-3">
              <div className="stat-card">
                <p className="stat-label">👥 등록 직원</p>
                <p className="stat-value">{employees.length}</p>
                <p className="stat-sub">활성: {employees.filter((e) => e.isActive).length}명</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">📋 전체 보고서</p>
                <p className="stat-value">{reports.length}</p>
                <p className="stat-sub">완료: {completedReports}개</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">🔑 등록 키워드</p>
                <p className="stat-value">
                  {employees.reduce((sum, e) => sum + e.keywords.length, 0)}
                </p>
                <p className="stat-sub">
                  평균{' '}
                  {employees.length > 0
                    ? (
                        employees.reduce((sum, e) => sum + e.keywords.length, 0) /
                        employees.length
                      ).toFixed(1)
                    : 0}
                  개/직원
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div
              style={{
                margin: '24px 0 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--gray-900)' }}>
                빠른 실행
              </h2>
            </div>
            <div className="grid-2" style={{ marginBottom: 24 }}>
              <Link
                href="/employees/new"
                className="card"
                style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}
              >
                <span style={{ fontSize: 32 }}>➕</span>
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--gray-900)' }}>직원 등록</p>
                  <p style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 2 }}>
                    새 직원과 키워드를 등록합니다
                  </p>
                </div>
              </Link>
              <Link
                href="/employees"
                className="card"
                style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}
              >
                <span style={{ fontSize: 32 }}>🚀</span>
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--gray-900)' }}>보고서 생성</p>
                  <p style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 2 }}>
                    직원 목록에서 보고서를 생성합니다
                  </p>
                </div>
              </Link>
            </div>

            {/* Recent Reports */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--gray-900)' }}>
                최근 보고서
              </h2>
              <Link href="/reports" className="btn btn-secondary btn-sm">
                전체 보기
              </Link>
            </div>

            {recentReports.length === 0 ? (
              <div className="card">
                <div className="empty-state">
                  <span className="empty-icon">📭</span>
                  <p className="empty-title">아직 보고서가 없습니다</p>
                  <p className="empty-desc">직원을 등록하고 첫 번째 보고서를 생성해보세요</p>
                  <Link href="/employees/new" className="btn btn-primary">
                    직원 등록하기
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid-2">
                {recentReports.map((report) => (
                  <ReportCard key={report.id} report={report} onDelete={handleDeleteReport} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
