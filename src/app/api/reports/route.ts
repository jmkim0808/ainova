import { NextRequest, NextResponse } from 'next/server';
import { getReports, getReport, deleteReport } from '@/lib/storage';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const id = searchParams.get('id');

  if (id) {
    const report = getReport(id);
    if (!report) {
      return NextResponse.json({ error: '보고서를 찾을 수 없습니다.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: report });
  }

  const reports = getReports(employeeId ?? undefined);
  // Sort by newest first
  const sorted = [...reports].sort(
    (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  );
  return NextResponse.json({ success: true, data: sorted });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'id가 필요합니다.' }, { status: 400 });
  }
  const deleted = deleteReport(id);
  if (!deleted) {
    return NextResponse.json({ error: '보고서를 찾을 수 없습니다.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
