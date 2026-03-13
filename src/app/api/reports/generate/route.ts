import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getEmployee, saveReport } from '@/lib/storage';
import { generateResearchReport } from '@/lib/claude';
import { Report } from '@/types/report';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { employeeId, keywords: overrideKeywords } = body as {
    employeeId: string;
    keywords?: string[];
  };

  if (!employeeId) {
    return NextResponse.json({ error: 'employeeId가 필요합니다.' }, { status: 400 });
  }

  const employee = getEmployee(employeeId);
  if (!employee) {
    return NextResponse.json({ error: '직원을 찾을 수 없습니다.' }, { status: 404 });
  }

  const keywords = overrideKeywords ?? employee.keywords;
  if (!keywords || keywords.length === 0) {
    return NextResponse.json(
      { error: '리서치할 키워드가 없습니다. 키워드를 먼저 설정해주세요.' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const reportId = uuidv4();

  // Create a pending report first
  const pendingReport: Report = {
    id: reportId,
    employeeId,
    employeeName: employee.name,
    keywords,
    sections: [],
    overallSummary: '',
    generatedAt: now,
    status: 'generating',
    reportType: 'manual',
  };
  saveReport(pendingReport);

  try {
    const { sections, overallSummary } = await generateResearchReport(
      employee.name,
      employee.department,
      employee.position,
      keywords
    );

    const completedReport: Report = {
      ...pendingReport,
      sections,
      overallSummary,
      status: 'completed',
    };
    saveReport(completedReport);

    return NextResponse.json({ success: true, data: completedReport });
  } catch (error) {
    const failedReport: Report = {
      ...pendingReport,
      status: 'failed',
      error: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
    };
    saveReport(failedReport);

    return NextResponse.json({ error: '보고서 생성에 실패했습니다.' }, { status: 500 });
  }
}
