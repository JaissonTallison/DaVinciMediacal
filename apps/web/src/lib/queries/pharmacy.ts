'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { PaginatedResult, PharmacyPrescription } from '@/lib/types';

export function usePharmacyQueue() {
  return useQuery({
    queryKey: ['pharmacy', 'queue'],
    queryFn: () => apiFetch<PharmacyPrescription[]>('/pharmacy/queue'),
    refetchInterval: 20000,
  });
}

export function usePharmacyHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['pharmacy', 'history', page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<PharmacyPrescription>>('/pharmacy/history', {
        query: { page, pageSize },
      }),
  });
}

export function useDispensePrescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (prescriptionId: string) =>
      apiFetch<PharmacyPrescription>(
        `/pharmacy/prescriptions/${prescriptionId}/dispense`,
        { method: 'POST' },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pharmacy'] });
    },
  });
}
