'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { UserCog, UserPlus, Pencil } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/ui/page-header';
import { Field, Input, Select } from '@/components/ui/field';
import { SearchInput } from '@/components/ui/search-input';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { ActiveBadge } from '@/components/ui/badge';
import { EmptyState, ErrorMessage, TableSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import { ROLE_LABELS } from '@/lib/format';
import {
  useCreateUser,
  useUpdateUser,
  useUsers,
} from '@/lib/queries/users';
import { useProfessionals } from '@/lib/queries/professionals';
import { useAuth } from '@/lib/auth-context';
import type { StaffUser, UserRole } from '@/lib/types';

// The create/edit forms only expose a single "Nível de Acesso" input —
// the underlying role (which the API still uses for all @Roles() checks)
// is derived from it so permissions keep working exactly as before.
const LEVEL_TO_ROLE: Record<number, UserRole> = {
  1: 'RECEPCIONISTA',
  2: 'FARMACEUTICO',
  3: 'DENTISTA',
  4: 'ENFERMEIRO',
  5: 'MEDICO',
  6: 'GESTOR',
  7: 'ADMIN',
};

function roleForLevel(level: number): UserRole {
  const clamped = Math.min(7, Math.max(1, Math.round(level)));
  return LEVEL_TO_ROLE[clamped];
}

export default function UsuariosPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN';
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useUsers(undefined, applied, page);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<StaffUser | null>(null);

  const runSearch = (value: string) => {
    setApplied(value);
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestão"
        title="Gerenciamento de Usuários"
        description="Contas de acesso e permissões da equipe."
        action={
          isAdmin && (
            <Button onClick={() => setCreateOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Cadastrar Usuário
            </Button>
          )
        }
      />

      {!isAdmin && (
        <p className="text-sm text-foreground-muted">
          Apenas administradores podem criar ou editar usuários. Você está
          visualizando em modo somente leitura.
        </p>
      )}

      <Card>
        <CardBody>
          <SearchInput
            label="Pesquisar por Email ou Nome do Profissional"
            placeholder="Digite o email ou nome do profissional..."
            value={search}
            onChange={setSearch}
            onSearch={() => runSearch(search)}
            onClear={() => {
              setSearch('');
              runSearch('');
            }}
          />
        </CardBody>
      </Card>

      <Card>
        {isLoading && <TableSkeleton columns={5} />}
        {isError && <ErrorMessage message="Não foi possível carregar os usuários." />}
        {!isLoading && !isError && (!data || data.items.length === 0) && (
          <EmptyState icon={UserCog} title="Nenhum usuário encontrado" />
        )}
        {!isLoading && !isError && data && data.items.length > 0 && (
          <Table>
            <TableHead>
              <Th>Email (Login)</Th>
              <Th>Profissional Vinculado</Th>
              <Th>Nível</Th>
              <Th>Status</Th>
              {isAdmin && <Th>Ações</Th>}
            </TableHead>
            <TableBody>
              {data.items.map((u) => (
                <Tr key={u.id}>
                  <Td className="font-medium text-foreground">{u.email}</Td>
                  <Td>
                    {u.professional
                      ? u.professional.name
                      : `N/A (Usuário ${ROLE_LABELS[u.role] ?? u.role})`}
                  </Td>
                  <Td>{u.level}</Td>
                  <Td>
                    <ActiveBadge active={u.active} />
                  </Td>
                  {isAdmin && (
                    <Td>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditing(u)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </Button>
                    </Td>
                  )}
                </Tr>
              ))}
            </TableBody>
          </Table>
        )}
        {data && data.items.length > 0 && (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        )}
      </Card>

      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <EditUserModal user={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function ProfessionalLinkSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { data } = useProfessionals('', '', 'active', 1, 200);
  const options = data?.items ?? [];

  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Nenhum (Usuário Admin/Gestor)</option>
      {options.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name} — {p.cargo}
        </option>
      ))}
    </Select>
  );
}

function CreateUserModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [professionalId, setProfessionalId] = useState('');
  const [professionalName, setProfessionalName] = useState<string | null>(null);
  const [level, setLevel] = useState(1);
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const createUser = useCreateUser();

  const reset = () => {
    setEmail('');
    setPassword('');
    setProfessionalId('');
    setProfessionalName(null);
    setLevel(1);
    setActive(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const name = professionalName ?? email.split('@')[0];
      await createUser.mutateAsync({
        name,
        email,
        password,
        role: roleForLevel(level),
        level,
        professionalId: professionalId || undefined,
        active,
      });
      toast.success(`Usuário ${email} criado com sucesso.`);
      reset();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível criar o usuário.',
      );
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          reset();
          onClose();
        }
      }}
      title="Cadastrar Usuário"
      icon={UserPlus}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Field label="Email (Login)">
          <Input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Senha Provisória">
          <Input
            required
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <div>
          <Field label="Profissional Vinculado">
            <ProfessionalsListSelect
              value={professionalId}
              onChange={(id, name) => {
                setProfessionalId(id);
                setProfessionalName(name);
              }}
            />
          </Field>
          <p className="mt-1.5 text-[13px] text-foreground-muted">
            Selecione o profissional (médico, enfermeiro) correspondente a
            este login.
          </p>
        </div>
        <div>
          <Field label="Nível de Acesso (0-7)">
            <Input
              required
              type="number"
              min={0}
              max={7}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
            />
          </Field>
          <p className="mt-1.5 text-[13px] text-foreground-muted">
            Ex: 1=Recepcionista, 2=Farmacêutico, 3=Dentista, 4=Enfermeiro, 5=Médico, 6=Gestor, 7=Admin.
          </p>
        </div>
        <Field label="Status">
          <Select
            value={active ? 'active' : 'inactive'}
            onChange={(e) => setActive(e.target.value === 'active')}
          >
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
          </Select>
        </Field>

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="danger" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={createUser.isPending}>
            {createUser.isPending ? 'Salvando...' : 'Salvar Usuário'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ProfessionalsListSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string, name: string | null) => void;
}) {
  const { data } = useProfessionals('', '', 'active', 1, 200);
  const options = data?.items ?? [];

  return (
    <Select
      value={value}
      onChange={(e) => {
        const id = e.target.value;
        const match = options.find((p) => p.id === id);
        onChange(id, match?.name ?? null);
      }}
    >
      <option value="">Nenhum (Usuário Admin/Gestor)</option>
      {options.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name} — {p.cargo}
        </option>
      ))}
    </Select>
  );
}

function EditUserModal({
  user,
  onClose,
}: {
  user: StaffUser | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={!!user}
      onOpenChange={(next) => !next && onClose()}
      title={user ? `Editar — ${user.name}` : ''}
      icon={Pencil}
    >
      {user && <EditUserForm key={user.id} user={user} onClose={onClose} />}
    </Modal>
  );
}

function EditUserForm({
  user,
  onClose,
}: {
  user: StaffUser;
  onClose: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [level, setLevel] = useState(user.level);
  const [active, setActive] = useState(user.active);
  const [professionalId, setProfessionalId] = useState(user.professional?.id ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const updateUser = useUpdateUser(user.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await updateUser.mutateAsync({
        name,
        role: roleForLevel(level),
        level,
        active,
        password: password || undefined,
        professionalId: professionalId || null,
      });
      toast.success(`Usuário ${name} atualizado.`);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível atualizar o usuário.',
      );
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <Field label="Nome completo">
        <Input required value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <div>
        <Field label="Profissional Vinculado">
          <ProfessionalLinkSelect value={professionalId} onChange={setProfessionalId} />
        </Field>
        <p className="mt-1.5 text-[13px] text-foreground-muted">
          Selecione o profissional (médico, enfermeiro) correspondente a este
          login.
        </p>
      </div>
      <div>
        <Field label="Nível de Acesso (0-7)">
          <Input
            required
            type="number"
            min={0}
            max={7}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
          />
        </Field>
        <p className="mt-1.5 text-[13px] text-foreground-muted">
          Ex: 1=Recepcionista, 2=Farmacêutico, 3=Dentista, 4=Enfermeiro, 5=Médico, 6=Gestor, 7=Admin.
        </p>
      </div>
      <Field label="Nova senha (opcional)">
        <Input
          type="password"
          minLength={6}
          placeholder="Deixe em branco para manter a atual"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <Field label="Status">
        <Select
          value={active ? 'active' : 'inactive'}
          onChange={(e) => setActive(e.target.value === 'active')}
        >
          <option value="active">Ativo</option>
          <option value="inactive">Inativo</option>
        </Select>
      </Field>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="danger" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={updateUser.isPending}>
          {updateUser.isPending ? 'Salvando...' : 'Salvar Usuário'}
        </Button>
      </div>
    </form>
  );
}
