'use client';

import { useState, KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

export default function NewEmployeePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    department: '',
    position: '',
    reportFrequency: 'weekly' as 'daily' | 'weekly' | 'monthly',
  });
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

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

    if (!form.name || !form.email || !form.department || !form.position) {
      setError('모든 필수 항목을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, keywords }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? '등록에 실패했습니다.');
      } else {
        router.push('/employees');
      }
    } catch {
      setError('오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header title="직원 등록" subtitle="새 직원을 등록하고 담당 키워드를 설정합니다" />
      <div className="app-content">
        <div
          className="card"
          style={{ padding: 32, maxWidth: 600, margin: '0 auto' }}
        >
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">이름 *</label>
                <input
                  className="form-input"
                  placeholder="홍길동"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">이메일 *</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="hong@company.com"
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
                  placeholder="마케팅팀"
                  value={form.department}
                  onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">직책 *</label>
                <input
                  className="form-input"
                  placeholder="팀장"
                  value={form.position}
                  onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                />
              </div>
            </div>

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
              <label className="form-label">담당 키워드</label>
              <div className="keyword-input-row">
                <input
                  className="form-input"
                  placeholder="키워드 입력 후 Enter 또는 추가 버튼"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={handleKeywordKeyDown}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={addKeyword}
                >
                  추가
                </button>
              </div>
              <p className="form-hint">
                Enter 키를 눌러 키워드를 추가하세요. 예: AI트렌드, 마케팅전략, 경쟁사분석
              </p>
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

            {error && (
              <p style={{ color: 'var(--danger)', fontSize: 14 }}>{error}</p>
            )}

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
                    등록 중...
                  </>
                ) : (
                  '직원 등록'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
