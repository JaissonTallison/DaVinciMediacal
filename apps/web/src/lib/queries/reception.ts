'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { ArrivalType, EncounterSummary } from '@/lib/types';

export function useReceptionQueue() {
  return useQuery({
    queryKey: ['reception', 'queue'],
    queryFn: () => apiFetch<EncounterSummary[]>('/reception/queue'),
    refetchInterval: 20000,
  });
}

export interface RegisterArrivalInput {
  patientId: string;
  arrivalType?: ArrivalType;
  receptionNotes?: string;
}

export function useRegisterArrival() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterArrivalInput) =>
      apiFetch<EncounterSummary>('/reception/arrivals', {
        method: 'POST',
        body: input,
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
