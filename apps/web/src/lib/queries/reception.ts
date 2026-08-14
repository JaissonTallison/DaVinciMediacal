'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { EncounterSummary } from '@/lib/types';

export function useReceptionQueue() {
  return useQuery({
    queryKey: ['reception', 'queue'],
    queryFn: () => apiFetch<EncounterSummary[]>('/reception/queue'),
    refetchInterval: 20000,
  });
}

export function useRegisterArrival() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patientId: string) =>
      apiFetch<EncounterSummary>('/reception/arrivals', {
        method: 'POST',
        body: { patientId },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useStartTriage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (encounterId: string) =>
      apiFetch(`/reception/${encounterId}/start-triage`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception'] });
      queryClient.invalidateQueries({ queryKey: ['triage'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
