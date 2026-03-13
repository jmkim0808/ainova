'use client';

import Link from 'next/link';
import { Employee } from '@/types/employee';

interface EmployeeCardProps {
  employee: Employee;
  onDelete?: (id: string) => void;
  onGenerateReport?: (id: string) => void;
  isGenerating?: boolean;
}

const frequencyLabel: Record<string, string> = {
  daily: '매일',
  weekly: '매주',
  monthly: '매월',
};

export default function EmployeeCard({
  employee,
  onDelete,
  onGenerateReport,
  isGenerating,
}: EmployeeCardProps) {
  return (
    <div className="employee-card">
      <div className="employee-card-header">
        <div className="employee-avatar">
          {employee.name.charAt(0)}
        </div>
        <div className="employee-info">
          <h3 className="employee-name">{employee.name}</h3>
          <p className="employee-meta">
            {employee.department} · {employee.position}
          </p>
          <p className="employee-email">{employee.email}</p>
        </div>
        <div className="employee-badge">
          <span className={`status-badge ${employee.isActive ? 'badge-active' : 'badge-inactive'}`}>
            {employee.isActive ? '활성' : '비활성'}
          </span>
        </div>
      </div>

      <div className="keyword-section">
        <p className="section-label">담당 키워드</p>
        <div className="keyword-list">
          {employee.keywords.length > 0 ? (
            employee.keywords.map((kw, i) => (
              <span key={i} className="keyword-badge">
                {kw}
              </span>
            ))
          ) : (
            <span className="no-keywords">키워드 없음</span>
          )}
        </div>
      </div>

      <div className="employee-card-footer">
        <div className="frequency-info">
          <span className="frequency-icon">🔔</span>
          <span className="frequency-text">
            보고 주기: {frequencyLabel[employee.reportFrequency]}
          </span>
        </div>
        <div className="card-actions">
          <Link href={`/employees/${employee.id}`} className="btn btn-secondary btn-sm">
            편집
          </Link>
          <button
            onClick={() => onGenerateReport?.(employee.id)}
            disabled={isGenerating || employee.keywords.length === 0}
            className="btn btn-primary btn-sm"
          >
            {isGenerating ? '생성 중...' : '보고서 생성'}
          </button>
          {onDelete && (
            <button
              onClick={() => {
                if (confirm(`${employee.name} 직원을 삭제하시겠습니까?`)) {
                  onDelete(employee.id);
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
