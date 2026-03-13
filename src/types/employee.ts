export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  keywords: string[];
  reportFrequency: 'daily' | 'weekly' | 'monthly';
  reportDay?: number; // 0-6 for weekly (day of week), 1-31 for monthly
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeInput {
  name: string;
  email: string;
  department: string;
  position: string;
  keywords: string[];
  reportFrequency: 'daily' | 'weekly' | 'monthly';
  reportDay?: number;
}
