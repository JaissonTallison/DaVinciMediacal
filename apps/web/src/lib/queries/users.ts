'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { PaginatedResult, StaffUser, UserRole } from '@/lib/types';

export function useUsers(
  roles?: UserRole[],
  query = '',
  page = 1,
  pageSize = 20,
) {
  const roleParam = roles?.join(',');
  return useQuery({
    queryKey: ['users', roleParam ?? 'all', query, page, pageSize],
    queryFn: () =>
      apiFetch<PaginatedResult<StaffUser>>('/users', {
        query: { role: roleParam, q: query, page, pageSize },
      }),
  });
}

export interface StaffPickerEntry {
  id: string;
  name: string;
}

/** Lightweight, low-privilege staff list (id + name only, active users) —
 * accessible to any authenticated role, unlike `useUsers` which requires
 * ADMIN/GESTOR. Used for in-workflow "responsible professional" pickers
 * (e.g. triage) where the acting user isn't necessarily an admin. */
export function useStaffPicker(roles?: UserRole[]) {
  const roleParam = roles?.join(',');
  return useQuery({
    queryKey: ['users', 'staff-picker', roleParam ?? 'all'],
    queryFn: () =>
      apiFetch<StaffPickerEntry[]>('/users/staff-picker', {
        query: { role: roleParam },
      }),
  });
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  level?: number;
  professionalId?: string;
  active?: boolean;
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) =>
      apiFetch<StaffUser>('/users', { method: 'POST', body: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export interface UpdateUserInput {
  name?: string;
  role?: UserRole;
  level?: number;
  active?: boolean;
  password?: string;
  professionalId?: string | null;
}

export function useUpdateUser(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateUserInput) =>
      apiFetch<StaffUser>(`/users/${userId}`, {
        method: 'PATCH',
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}
