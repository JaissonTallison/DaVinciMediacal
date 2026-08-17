'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type {
  ConsultationOutcome,
  EncounterDetail,
  EncounterSummary,
  PaginatedResult,
} from '@/lib/types';

export function useAttendanceQueue() {
  return useQuery({
    queryKey: ['attendance', 'queue'],
    queryFn: () => apiFetch<EncounterSummary[]>('/attendance/queue'),
    refetchInterval: 20000,
  });
}

export function useMyAttendanceHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['attendance', 'my-history', page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<EncounterDetail>>('/attendance/my-history', {
        query: { page, pageSize },
      }),
  });
}

export function useAttendanceDetail(encounterId: string | null) {
  return useQuery({
    queryKey: ['attendance', encounterId],
    queryFn: () => apiFetch<EncounterDetail>(`/attendance/${encounterId}`),
    enabled: !!encounterId,
  });
}

export function useStartAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (encounterId: string) =>
      apiFetch(`/attendance/${encounterId}/start`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
}

export interface PrescriptionItemInput {
  medication: string;
  route: string;
  dosage?: string;
  quantity?: string;
}

export interface ExamRequestInput {
  examName: string;
  notes?: string;
}

export interface CertificateInput {
  daysOff?: number;
  cid?: string;
  content?: string;
}

export interface CompleteAttendanceInput {
  outcome: ConsultationOutcome;
  notes: string;
  diagnosisCid?: string;
  medications?: PrescriptionItemInput[];
  examRequests?: ExamRequestInput[];
  certificate?: CertificateInput;
  requestedWard?: string;
  reportContent?: string;
}

export function useCompleteAttendance(encounterId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CompleteAttendanceInput) =>
      apiFetch(`/attendance/${encounterId}/complete`, {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['observation'] });
      queryClient.invalidateQueries({ queryKey: ['internment'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
