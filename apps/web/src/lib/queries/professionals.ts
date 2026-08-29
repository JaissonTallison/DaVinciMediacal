'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { PaginatedResult, Professional } from '@/lib/types';

export function useProfessionals(
  query: string,
  cargo: string,
  status: string,
  page = 1,
  pageSize = 20,
) {
  return useQuery({
    queryKey: ['professionals', 'search', query, cargo, status, page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<Professional>>('/professionals', {
        query: { q: query, cargo, status, page, pageSize },
      }),
  });
}

export function useProfessionalCargos() {
  return useQuery({
    queryKey: ['professionals', 'cargos'],
    queryFn: () => apiFetch<string[]>('/professionals/cargos'),
  });
}

export interface ProfessionalPickerEntry {
  id: string;
  name: string;
}

/** Lightweight, low-privilege professional list (id + name, active only) —
 * accessible to any authenticated role, unlike `useProfessionals` which
 * requires ADMIN/GESTOR. Used for in-workflow pickers (e.g. scheduling a
 * dental appointment) where the acting user isn't necessarily an admin. */
export function useProfessionalStaffPicker(cargo?: string) {
  return useQuery({
    queryKey: ['professionals', 'staff-picker', cargo ?? 'all'],
    queryFn: () =>
      apiFetch<ProfessionalPickerEntry[]>('/professionals/staff-picker', {
        query: { cargo },
      }),
  });
}

export interface CreateProfessionalInput {
  name: string;
  cpf?: string;
  rg?: string;
  birthDate?: string;
  hospitalId?: string;
  cargo: string;
  council?: string;
  councilNumber?: string;
  specialty?: string;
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

export function useCreateProfessional() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProfessionalInput) =>
      apiFetch<Professional>('/professionals', { method: 'POST', body: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
    },
  });
}

export interface UpdateProfessionalInput {
  name?: string;
  cpf?: string;
  rg?: string;
  birthDate?: string;
  hospitalId?: string;
  cargo?: string;
  council?: string;
  councilNumber?: string;
  specialty?: string;
  phone?: string;
  email?: string;
  cep?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  active?: boolean;
}

export function useUpdateProfessional(professionalId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfessionalInput) =>
      apiFetch<Professional>(`/professionals/${professionalId}`, {
        method: 'PATCH',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}
