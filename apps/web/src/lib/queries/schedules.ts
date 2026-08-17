'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { DayOfWeek, ScheduleBlock } from '@/lib/types';

export function useScheduleBlocks(professionalId?: string) {
  return useQuery({
    queryKey: ['schedules', professionalId ?? 'all'],
    queryFn: () =>
      apiFetch<ScheduleBlock[]>('/schedules', {
        query: { professionalId },
      }),
  });
}

export interface CreateScheduleBlockInput {
  professionalId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export function useCreateScheduleBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateScheduleBlockInput) =>
      apiFetch<ScheduleBlock>('/schedules', { method: 'POST', body: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
}

export function useDeleteScheduleBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch(`/schedules/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });
}
