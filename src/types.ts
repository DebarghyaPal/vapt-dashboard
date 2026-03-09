export type ScanResult = {
  url: string;
  status: number;
  headers: Record<string, string>;
};

export type HeaderAnalysis = {
  name: string;
  status: 'Pass' | 'Fail' | 'Info';
  currentValue: string;
  remediation: string;
};

export type CVE = {
  id: string;
  description: string;
  score: number;
  date: string;
};
