'use client';

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';

export interface ReportsSummary {
  date: string;
  currentQueueCount: number;
  attendancesStartedToday: number;
  attendancesFinishedToday: number;
  avgTriageMinutes: number | null;
  riskClassificationToday: Record<string, number>;
  outcomesToday: Record<string, number>;
}

export function useReportsSummary() {
  return useQuery({
    queryKey: ['reports', 'summary'],
    queryFn: () => apiFetch<ReportsSummary>('/reports/summary'),
    refetchInterval: 30000,
  });
}
