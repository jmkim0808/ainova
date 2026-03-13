import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getEmployees, saveEmployee } from '@/lib/storage';
import { CreateEmployeeInput, Employee } from '@/types/employee';

export async function GET() {
  const employees = getEmployees();
  return NextResponse.json({ success: true, data: employees });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as CreateEmployeeInput;

  if (!body.name || !body.email || !body.department || !body.position) {
    return NextResponse.json(
      { error: '이름, 이메일, 부서, 직책은 필수입니다.' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const employee: Employee = {
    id: uuidv4(),
    name: body.name,
    email: body.email,
    department: body.department,
    position: body.position,
    keywords: body.keywords ?? [],
    reportFrequency: body.reportFrequency ?? 'weekly',
    reportDay: body.reportDay,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  saveEmployee(employee);
  return NextResponse.json({ success: true, data: employee }, { status: 201 });
}
