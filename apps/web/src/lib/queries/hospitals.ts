'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { Hospital, PaginatedResult } from '@/lib/types';

export function useHospitals(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['hospitals', page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<Hospital>>('/hospitals', {
        query: { page, pageSize },
      }),
  });
}

export interface HospitalInput {
  name: string;
  corporateName?: string;
  cnpj?: string;
  cnes?: string;
  phone?: string;
  email?: string;
  cep?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export function useCreateHospital() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: HospitalInput) =>
      apiFetch<Hospital>('/hospitals', { method: 'POST', body: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospitals'] });
    },
  });
}

export function useUpdateHospital(hospitalId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<HospitalInput> & { active?: boolean }) =>
      apiFetch<Hospital>(`/hospitals/${hospitalId}`, {
        method: 'PATCH',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospitals'] });
    },
  });
}
