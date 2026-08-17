'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { EncounterDetail, PaginatedResult } from '@/lib/types';

export function useObservationList(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['observation', 'list', page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<EncounterDetail>>('/observation', {
        query: { page, pageSize },
      }),
    refetchInterval: 20000,
  });
}

export function useObservationDetail(encounterId: string | null) {
  return useQuery({
    queryKey: ['observation', encounterId],
    queryFn: () => apiFetch<EncounterDetail>(`/observation/${encounterId}`),
    enabled: !!encounterId,
  });
}

export function useAddObservationNote(encounterId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content: string) =>
      apiFetch<EncounterDetail>(`/observation/${encounterId}/notes`, {
        method: 'POST',
        body: { content },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['observation'] });
    },
  });
}

export function useDischargeObservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (encounterId: string) =>
      apiFetch(`/observation/${encounterId}/discharge`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['observation'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
