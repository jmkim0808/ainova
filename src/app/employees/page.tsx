'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import EmployeeCard from '@/components/EmployeeCard';
import { Employee } from '@/types/employee';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetch('/api/employees')
      .then((r) => r.json())
      .then((res) => {
        setEmployees(res.data ?? []);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id: string) => {
    await fetch(`/api/employees/${id}`, { method: 'DELETE' });
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    showToast('직원이 삭제되었습니다.', 'success');
  };

  const handleGenerateReport = async (employeeId: string) => {
    setGeneratingId(employeeId);
    try {
      const res = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? '보고서 생성에 실패했습니다.', 'error');
      } else {
        showToast('보고서가 생성되었습니다! 보고서 탭에서 확인하세요.', 'success');
      }
    } catch {
      showToast('오류가 발생했습니다.', 'error');
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <>
      <Header
        title="직원 관리"
        subtitle={`총 ${employees.length}명의 직원이 등록되어 있습니다`}
        action={
          <Link href="/employees/new" className="btn btn-primary">
            ➕ 직원 등록
          </Link>
        }
      />
      <div className="app-content">
        {loading ? (
          <div className="empty-state">
            <div
              className="spinner"
              style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--gray-200)', width: 32, height: 32 }}
            />
          </div>
        ) : employees.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <span className="empty-icon">👥</span>
              <p className="empty-title">등록된 직원이 없습니다</p>
              <p className="empty-desc">직원을 등록하여 맞춤형 AI 리서치 보고를 시작하세요</p>
              <Link href="/employees/new" className="btn btn-primary">
                첫 직원 등록하기
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            {employees.map((employee) => (
              <EmployeeCard
                key={employee.id}
                employee={employee}
                onDelete={handleDelete}
                onGenerateReport={handleGenerateReport}
                isGenerating={generatingId === employee.id}
              />
            ))}
          </div>
        )}
      </div>

      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </>
  );
}
