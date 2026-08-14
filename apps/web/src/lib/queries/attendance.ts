'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type {
  ConsultationOutcome,
  EncounterDetail,
  EncounterSummary,
} from '@/lib/types';

export function useAttendanceQueue() {
  return useQuery({
    queryKey: ['attendance', 'queue'],
    queryFn: () => apiFetch<EncounterSummary[]>('/attendance/queue'),
    refetchInterval: 20000,
  });
}

export function useMyAttendanceHistory() {
  return useQuery({
    queryKey: ['attendance', 'my-history'],
    queryFn: () => apiFetch<EncounterDetail[]>('/attendance/my-history'),
  });
}

export function useAttendanceDetail(encounterId: string) {
  return useQuery({
    queryKey: ['attendance', encounterId],
    queryFn: () => apiFetch<EncounterDetail>(`/attendance/${encounterId}`),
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

export interface CompleteAttendanceInput {
  outcome: ConsultationOutcome;
  notes?: string;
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
