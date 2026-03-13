'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import ReportCard from '@/components/ReportCard';
import { Report } from '@/types/report';
import { Employee } from '@/types/employee';

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterEmployee, setFilterEmployee] = useState('');
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    Promise.all([
      fetch('/api/reports').then((r) => r.json()),
      fetch('/api/employees').then((r) => r.json()),
    ]).then(([repRes, empRes]) => {
      setReports(repRes.data ?? []);
      setEmployees(empRes.data ?? []);
      setLoading(false);
    });
  }, []);

  const handleDelete = async (id: string) => {
    await fetch(`/api/reports?id=${id}`, { method: 'DELETE' });
    setReports((prev) => prev.filter((r) => r.id !== id));
    showToast('보고서가 삭제되었습니다.', 'success');
  };

  const handleGenerateAll = async () => {
    const activeEmployees = employees.filter(
      (e) => e.isActive && e.keywords.length > 0
    );
    if (activeEmployees.length === 0) {
      showToast('키워드가 설정된 활성 직원이 없습니다.', 'error');
      return;
    }

    setGeneratingId('all');
    let successCount = 0;
    for (const emp of activeEmployees) {
      try {
        const res = await fetch('/api/reports/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employeeId: emp.id }),
        });
        if (res.ok) successCount++;
      } catch {
        // continue
      }
    }

    // Refresh reports
    const repRes = await fetch('/api/reports').then((r) => r.json());
    setReports(repRes.data ?? []);
    setGeneratingId(null);
    showToast(`${successCount}명의 보고서가 생성되었습니다.`, 'success');
  };

  const filteredReports = filterEmployee
    ? reports.filter((r) => r.employeeId === filterEmployee)
    : reports;

  return (
    <>
      <Header
        title="보고서"
        subtitle={`총 ${reports.length}개의 보고서`}
        action={
          <button
            className="btn btn-primary"
            onClick={handleGenerateAll}
            disabled={generatingId === 'all'}
          >
            {generatingId === 'all' ? (
              <>
                <span className="spinner" />
                전체 생성 중...
              </>
            ) : (
              '🔄 전체 보고서 생성'
            )}
          </button>
        }
      />
      <div className="app-content">
        {/* Filter */}
        {employees.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <select
              className="form-select"
              style={{ maxWidth: 240 }}
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
            >
              <option value="">전체 직원</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.department})
                </option>
              ))}
            </select>
          </div>
        )}

        {loading ? (
          <div className="empty-state">
            <div
              className="spinner"
              style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--gray-200)', width: 32, height: 32 }}
            />
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <span className="empty-icon">📋</span>
              <p className="empty-title">보고서가 없습니다</p>
              <p className="empty-desc">
                직원 목록에서 보고서를 생성하거나 전체 보고서 생성을 클릭하세요
              </p>
              <Link href="/employees" className="btn btn-primary">
                직원 목록 보기
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            {filteredReports.map((report) => (
              <ReportCard key={report.id} report={report} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
    </>
  );
}
