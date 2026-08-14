'use client';

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';

export interface DashboardSummary {
  totalPatients: number;
  activeProfessionals: number;
  flow: {
    reception: number;
    triage: number;
    attendance: number;
    observation: number;
  };
}

export interface ArrivalsDay {
  date: string;
  count: number;
}

export interface ArrivalsMonth {
  month: number;
  count: number;
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => apiFetch<DashboardSummary>('/dashboard/summary'),
    refetchInterval: 30000,
  });
}

export function useArrivals30Days() {
  return useQuery({
    queryKey: ['dashboard', 'arrivals-30d'],
    queryFn: () => apiFetch<ArrivalsDay[]>('/dashboard/arrivals-30d'),
    refetchInterval: 60000,
  });
}

export function useArrivalsMonthly() {
  return useQuery({
    queryKey: ['dashboard', 'arrivals-monthly'],
    queryFn: () => apiFetch<ArrivalsMonth[]>('/dashboard/arrivals-monthly'),
    refetchInterval: 60000,
  });
}
