'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type {
  DentalAppointment,
  DentalEncounter,
  PaginatedResult,
} from '@/lib/types';

export function useDentalQueue() {
  return useQuery({
    queryKey: ['dental', 'queue'],
    queryFn: () => apiFetch<DentalEncounter[]>('/dental/queue'),
    refetchInterval: 20000,
  });
}

export function useDentalHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['dental', 'history', page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<DentalEncounter>>('/dental/history', {
        query: { page, pageSize },
      }),
  });
}

export function useDentalDetail(encounterId: string | null) {
  return useQuery({
    queryKey: ['dental', encounterId],
    queryFn: () => apiFetch<DentalEncounter>(`/dental/${encounterId}`),
    enabled: !!encounterId,
  });
}

export function useDentalAppointments(date?: string) {
  return useQuery({
    queryKey: ['dental', 'appointments', date ?? 'all'],
    queryFn: () =>
      apiFetch<DentalAppointment[]>('/dental/appointments', {
        query: { date },
      }),
    refetchInterval: 20000,
  });
}

export interface RegisterDentalArrivalInput {
  patientId: string;
  reason?: string;
}

export function useRegisterDentalArrival() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterDentalArrivalInput) =>
      apiFetch<DentalEncounter>('/dental/arrivals', {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dental'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export interface CreateDentalAppointmentInput {
  patientId: string;
  dentistId?: string;
  scheduledAt: string;
  notes?: string;
}

export function useCreateDentalAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateDentalAppointmentInput) =>
      apiFetch<DentalAppointment>('/dental/appointments', {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dental', 'appointments'] });
    },
  });
}

export function useCancelDentalAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (appointmentId: string) =>
      apiFetch(`/dental/appointments/${appointmentId}/cancel`, {
        method: 'POST',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dental', 'appointments'] });
    },
  });
}

export function useCheckInDentalAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (appointmentId: string) =>
      apiFetch<DentalEncounter>(`/dental/appointments/${appointmentId}/checkin`, {
        method: 'POST',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dental'] });
    },
  });
}

export function useStartDentalEncounter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (encounterId: string) =>
      apiFetch(`/dental/${encounterId}/start`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dental'] });
    },
  });
}

export interface CompleteDentalEncounterInput {
  procedure: string;
  teeth?: string;
  notes?: string;
}

export function useCompleteDentalEncounter(encounterId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CompleteDentalEncounterInput) =>
      apiFetch(`/dental/${encounterId}/complete`, {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dental'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
