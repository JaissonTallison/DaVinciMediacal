'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type {
  PaginatedResult,
  Patient,
  PatientHistory,
  PatientRace,
  PatientSex,
} from '@/lib/types';

export function usePatientSearch(
  query: string,
  page = 1,
  pageSize = 20,
) {
  return useQuery({
    queryKey: ['patients', 'search', query, page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<Patient>>('/patients', {
        query: { q: query, page, pageSize },
      }),
  });
}

export interface CreatePatientInput {
  name: string;
  motherName?: string;
  cpf: string;
  rg?: string;
  susNumber?: string;
  medicalRecordNumber?: string;
  birthDate: string;
  sex?: PatientSex;
  race?: PatientRace;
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
