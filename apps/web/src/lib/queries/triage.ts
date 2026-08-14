'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { EncounterDetail, EncounterSummary, RiskLevel } from '@/lib/types';

export function useTriageQueue() {
  return useQuery({
    queryKey: ['triage', 'queue'],
    queryFn: () => apiFetch<EncounterSummary[]>('/triage/queue'),
    refetchInterval: 20000,
  });
}

export function useTriageHistory() {
  return useQuery({
    queryKey: ['triage', 'history'],
    queryFn: () => apiFetch<EncounterDetail[]>('/triage/history'),
  });
}

export function useTriageDetail(encounterId: string) {
  return useQuery({
    queryKey: ['triage', encounterId],
    queryFn: () => apiFetch<EncounterDetail>(`/triage/${encounterId}`),
  });
}

export function useStartTriageProcess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (encounterId: string) =>
      apiFetch(`/triage/${encounterId}/start`, { method: 'POST' }),
    onSuccess: (_, encounterId) => {
      queryClient.invalidateQueries({ queryKey: ['triage'] });
      queryClient.invalidateQueries({ queryKey: ['triage', encounterId] });
    },
  });
}

export interface CompleteTriageInput {
  riskLevel: RiskLevel;
  notes?: string;
}

export function useCompleteTriage(encounterId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CompleteTriageInput) =>
      apiFetch(`/triage/${encounterId}/complete`, {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['triage'] });
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
