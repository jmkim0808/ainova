import fs from 'fs';
import path from 'path';
import { Employee } from '@/types/employee';
import { Report } from '@/types/report';

const DATA_DIR = path.join(process.cwd(), 'data');
const EMPLOYEES_FILE = path.join(DATA_DIR, 'employees.json');
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON<T>(filePath: string, defaultValue: T): T {
  ensureDataDir();
  if (!fs.existsSync(filePath)) {
    return defaultValue;
  }
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch {
    return defaultValue;
  }
}

function writeJSON<T>(filePath: string, data: T): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Employee CRUD
export function getEmployees(): Employee[] {
  return readJSON<Employee[]>(EMPLOYEES_FILE, []);
}

export function getEmployee(id: string): Employee | null {
  const employees = getEmployees();
  return employees.find((e) => e.id === id) ?? null;
}

export function saveEmployee(employee: Employee): Employee {
  const employees = getEmployees();
  const index = employees.findIndex((e) => e.id === employee.id);
  if (index >= 0) {
    employees[index] = employee;
  } else {
    employees.push(employee);
  }
  writeJSON(EMPLOYEES_FILE, employees);
  return employee;
}

export function deleteEmployee(id: string): boolean {
  const employees = getEmployees();
  const filtered = employees.filter((e) => e.id !== id);
  if (filtered.length === employees.length) return false;
  writeJSON(EMPLOYEES_FILE, filtered);
  return true;
}

// Report CRUD
export function getReports(employeeId?: string): Report[] {
  const reports = readJSON<Report[]>(REPORTS_FILE, []);
  if (employeeId) {
    return reports.filter((r) => r.employeeId === employeeId);
  }
  return reports;
}

export function getReport(id: string): Report | null {
  const reports = getReports();
  return reports.find((r) => r.id === id) ?? null;
}

export function saveReport(report: Report): Report {
  const reports = getReports();
  const index = reports.findIndex((r) => r.id === report.id);
  if (index >= 0) {
    reports[index] = report;
  } else {
    reports.push(report);
  }
  writeJSON(REPORTS_FILE, reports);
  return report;
}

export function deleteReport(id: string): boolean {
  const reports = getReports();
  const filtered = reports.filter((r) => r.id !== id);
  if (filtered.length === reports.length) return false;
  writeJSON(REPORTS_FILE, filtered);
  return true;
}
