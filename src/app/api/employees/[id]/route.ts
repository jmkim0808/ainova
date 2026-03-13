import { NextRequest, NextResponse } from 'next/server';
import { getEmployee, saveEmployee, deleteEmployee } from '@/lib/storage';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const employee = getEmployee(id);
  if (!employee) {
    return NextResponse.json({ error: '직원을 찾을 수 없습니다.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: employee });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const employee = getEmployee(id);
  if (!employee) {
    return NextResponse.json({ error: '직원을 찾을 수 없습니다.' }, { status: 404 });
  }

  const body = await request.json();
  const updated = {
    ...employee,
    ...body,
    id,
    updatedAt: new Date().toISOString(),
  };

  saveEmployee(updated);
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = deleteEmployee(id);
  if (!deleted) {
    return NextResponse.json({ error: '직원을 찾을 수 없습니다.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
