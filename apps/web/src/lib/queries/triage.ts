'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type {
  EncounterDetail,
  EncounterSummary,
  PaginatedResult,
  RiskLevel,
} from '@/lib/types';

export function useTriageQueue() {
  return useQuery({
    queryKey: ['triage', 'queue'],
    queryFn: () => apiFetch<EncounterSummary[]>('/triage/queue'),
    refetchInterval: 20000,
  });
}

export function useTriageHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['triage', 'history', page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<EncounterDetail>>('/triage/history', {
        query: { page, pageSize },
      }),
  });
}

export function useTriageDetail(encounterId: string | null) {
  return useQuery({
    queryKey: ['triage', encounterId],
    queryFn: () => apiFetch<EncounterDetail>(`/triage/${encounterId}`),
    enabled: !!encounterId,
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
  professionalId?: string;
  chiefComplaint: string;
  bloodPressure?: string;
  temperature?: number;
  heartRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  allergies?: string;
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
