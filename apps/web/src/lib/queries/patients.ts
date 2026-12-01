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

export function usePatientSearch(query: string, page = 1, pageSize = 20) {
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

export type PatientPrefill = Partial<CreatePatientInput>;

export type PatientLookupResult =
  | { source: 'LOCAL'; patient: Patient }
  | { source: 'SUS'; sourceName: string; data: PatientPrefill }
  | { source: null; susUnavailable: boolean };

export function lookupPatientByCpf(cpf: string) {
  return apiFetch<PatientLookupResult>('/patients/lookup', { query: { cpf } });
}

export interface CepAddress {
  street: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

/** Consulta o endereço no ViaCEP (serviço público e gratuito). */
export async function fetchAddressByCep(
  cep: string,
): Promise<CepAddress | null> {
  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    erro?: boolean | string;
    logradouro?: string;
    complemento?: string;
    bairro?: string;
    localidade?: string;
    uf?: string;
  };
  if (data.erro) return null;
  return {
    street: data.logradouro ?? '',
    complement: data.complemento ?? '',
    neighborhood: data.bairro ?? '',
    city: data.localidade ?? '',
    state: data.uf ?? '',
  };
}
