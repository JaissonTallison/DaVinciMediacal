'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { Patient, PatientHistory } from '@/lib/types';

export function usePatientSearch(query: string) {
  return useQuery({
    queryKey: ['patients', 'search', query],
    queryFn: () => apiFetch<Patient[]>('/patients', { query: { q: query } }),
  });
}

export interface CreatePatientInput {
  name: string;
  cpf: string;
  susNumber?: string;
  birthDate: string;
  phone?: string;
}

export function useCreatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePatientInput) =>
      apiFetch<Patient>('/patients', { method: 'POST', body: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
    },
  });
}

export function usePatientHistory(patientId: string | null) {
  return useQuery({
    queryKey: ['patients', patientId, 'history'],
    queryFn: () => apiFetch<PatientHistory>(`/patients/${patientId}/history`),
    enabled: !!patientId,
  });
}
