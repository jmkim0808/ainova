export interface ReportSection {
  keyword: string;
  summary: string;
  keyPoints: string[];
  trends: string[];
  recommendations: string[];
  sources?: string[];
}

export interface Report {
  id: string;
  employeeId: string;
  employeeName: string;
  keywords: string[];
  sections: ReportSection[];
  overallSummary: string;
  generatedAt: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  error?: string;
  reportType: 'scheduled' | 'manual';
}

export interface CreateReportInput {
  employeeId: string;
  keywords?: string[];
  reportType?: 'scheduled' | 'manual';
}
