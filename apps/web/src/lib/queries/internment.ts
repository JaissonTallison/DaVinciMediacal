'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { EncounterDetail } from '@/lib/types';

export function useInternmentList() {
  return useQuery({
    queryKey: ['internment', 'list'],
    queryFn: () => apiFetch<EncounterDetail[]>('/internment'),
    refetchInterval: 20000,
  });
}

export function useAddInternmentNote(encounterId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content: string) =>
      apiFetch<EncounterDetail>(`/internment/${encounterId}/notes`, {
        method: 'POST',
        body: { content },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internment'] });
    },
  });
}

export function useResolveInternmentPendency() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (encounterId: string) =>
      apiFetch(`/internment/${encounterId}/resolve`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internment'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
