'use client';

import { useEffect, useState, KeyboardEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/Header';
import { Employee } from '@/types/employee';

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: '',
    position: '',
    reportFrequency: 'weekly' as 'daily' | 'weekly' | 'monthly',
    isActive: true,
  });
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/employees/${id}`)
      .then((r) => r.json())
      .then((res) => {
        const emp: Employee = res.data;
        setForm({
          name: emp.name,
          email: emp.email,
          department: emp.department,
          position: emp.position,
          reportFrequency: emp.reportFrequency,
          isActive: emp.isActive,
        });
        setKeywords(emp.keywords ?? []);
        setLoading(false);
      });
  }, [id]);

  const addKeyword = () => {
    const kw = keywordInput.trim();
    if (kw && !keywords.includes(kw)) {
      setKeywords((prev) => [...prev, kw]);
    }
    setKeywordInput('');
  };

  const handleKeywordKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addKeyword();
    }
  };

  const removeKeyword = (kw: string) => {
    setKeywords((prev) => prev.filter((k) => k !== kw));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, keywords }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? '저장에 실패했습니다.');
      } else {
        router.push('/employees');
      }
    } catch {
      setError('오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header title="직원 편집" />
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

  return (
    <>
      <Header title="직원 편집" subtitle="직원 정보와 담당 키워드를 수정합니다" />
      <div className="app-content">
        <div className="card" style={{ padding: 32, maxWidth: 600, margin: '0 auto' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">이름 *</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">이메일 *</label>
                <input
                  className="form-input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">부서 *</label>
                <input
                  className="form-input"
                  value={form.department}
                  onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">직책 *</label>
                <input
                  className="form-input"
                  value={form.position}
                  onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">보고 주기</label>
                <select
                  className="form-select"
                  value={form.reportFrequency}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      reportFrequency: e.target.value as 'daily' | 'weekly' | 'monthly',
                    }))
                  }
                >
                  <option value="daily">매일</option>
                  <option value="weekly">매주</option>
                  <option value="monthly">매월</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">상태</label>
                <select
                  className="form-select"
                  value={form.isActive ? 'active' : 'inactive'}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isActive: e.target.value === 'active' }))
                  }
                >
                  <option value="active">활성</option>
                  <option value="inactive">비활성</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">담당 키워드</label>
              <div className="keyword-input-row">
                <input
                  className="form-input"
                  placeholder="키워드 입력 후 Enter 또는 추가 버튼"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={handleKeywordKeyDown}
                />
                <button type="button" className="btn btn-secondary" onClick={addKeyword}>
                  추가
                </button>
              </div>
              {keywords.length > 0 && (
                <div className="keyword-tags">
                  {keywords.map((kw) => (
                    <span key={kw} className="keyword-tag">
                      {kw}
                      <button type="button" onClick={() => removeKeyword(kw)}>
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {error && <p style={{ color: 'var(--danger)', fontSize: 14 }}>{error}</p>}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => router.push('/employees')}
              >
                취소
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner" />
                    저장 중...
                  </>
                ) : (
                  '저장'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
