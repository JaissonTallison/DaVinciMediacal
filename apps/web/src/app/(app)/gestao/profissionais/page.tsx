'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Stethoscope, UserPlus } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/ui/page-header';
import { Field, Input, Select } from '@/components/ui/field';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { ActiveBadge } from '@/components/ui/badge';
import { EmptyState, ErrorMessage, TableSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import { BRAZIL_STATES, CARGO_OPTIONS, COUNCIL_OPTIONS } from '@/lib/format';
import { useHospitals } from '@/lib/queries/hospitals';
import {
  useCreateProfessional,
  useProfessionalCargos,
  useProfessionals,
  useUpdateProfessional,
  type CreateProfessionalInput,
} from '@/lib/queries/professionals';
import { useAuth } from '@/lib/auth-context';
import type { Professional } from '@/lib/types';

export default function ProfissionaisPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN';

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [cargo, setCargo] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useProfessionals(
    appliedSearch,
    cargo,
    status,
    page,
  );
  const { data: cargos } = useProfessionalCargos();

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Professional | null>(null);

  const runFilter = () => {
    setAppliedSearch(search);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setAppliedSearch('');
    setCargo('');
    setStatus('');
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestão"
        title="Gerenciamento de Profissionais"
        description="Corpo clínico e equipe técnica das unidades."
        action={
          isAdmin && (
            <Button onClick={() => setCreateOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Cadastrar Profissional
            </Button>
          )
        }
      />

      <Card>
        <CardBody className="flex flex-wrap items-end gap-4">
          <Field label="Pesquisar por Nome ou CPF" className="min-w-56 flex-1">
            <Input
              placeholder="Digite o nome ou CPF..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Field>
          <Field label="Filtrar por Cargo" className="w-48">
            <Select value={cargo} onChange={(e) => setCargo(e.target.value)}>
              <option value="">Todos os Cargos</option>
              {cargos?.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Filtrar por Status" className="w-40">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos os Status</option>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </Select>
          </Field>
          <div className="flex gap-2">
            <Button onClick={runFilter}>Filtrar</Button>
            <Button variant="secondary" onClick={clearFilters}>
              Limpar
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        {isLoading && <TableSkeleton columns={5} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar os profissionais." />
        )}
        {!isLoading && !isError && (!data || data.items.length === 0) && (
          <EmptyState
            icon={Stethoscope}
            title="Nenhum profissional encontrado"
            description={
              isAdmin
                ? 'Use o botão "Cadastrar Profissional" para cadastrar o primeiro.'
                : undefined
            }
          />
        )}
        {!isLoading && !isError && data && data.items.length > 0 && (
          <Table>
            <TableHead>
              <Th>Nome Completo</Th>
              <Th>Hospital</Th>
              <Th>Cargo</Th>
              <Th>Status</Th>
              {isAdmin && <Th>Ações</Th>}
            </TableHead>
            <TableBody>
              {data.items.map((p) => (
                <Tr key={p.id}>
                  <Td className="font-medium text-foreground">{p.name}</Td>
                  <Td>{p.hospital?.name ?? '—'}</Td>
                  <Td>{p.cargo}</Td>
                  <Td>
                    <ActiveBadge active={p.active} />
                  </Td>
                  {isAdmin && (
                    <Td>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditing(p)}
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

      <CreateProfessionalModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <EditProfessionalModal professional={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function HospitalSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { data } = useHospitals(1, 100);
  const options = data?.items ?? [];

  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Nenhum</option>
      {options.map((h) => (
        <option key={h.id} value={h.id}>
          {h.name}
        </option>
      ))}
    </Select>
  );
}

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="border-b border-border pb-2 text-[12.5px] font-semibold uppercase tracking-wide text-foreground-muted">
        {title}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">{children}</div>
    </div>
  );
}

const emptyProfessionalForm: CreateProfessionalInput = {
  name: '',
  cpf: '',
  rg: '',
  birthDate: '',
  hospitalId: '',
  cargo: '',
  council: '',
  councilNumber: '',
  specialty: '',
  phone: '',
  email: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
};

function CreateProfessionalModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CreateProfessionalInput>(emptyProfessionalForm);
  const [error, setError] = useState<string | null>(null);
  const createProfessional = useCreateProfessional();

  const set = (patch: Partial<CreateProfessionalInput>) =>
    setForm((f) => ({ ...f, ...patch }));

  const reset = () => {
    setForm(emptyProfessionalForm);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createProfessional.mutateAsync({
        ...form,
        cpf: form.cpf || undefined,
        rg: form.rg || undefined,
        birthDate: form.birthDate || undefined,
        hospitalId: form.hospitalId || undefined,
        council: form.council || undefined,
        councilNumber: form.councilNumber || undefined,
        specialty: form.specialty || undefined,
        phone: form.phone || undefined,
        email: form.email || undefined,
        cep: form.cep || undefined,
        street: form.street || undefined,
        number: form.number || undefined,
        complement: form.complement || undefined,
        neighborhood: form.neighborhood || undefined,
        city: form.city || undefined,
        state: form.state || undefined,
      });
      toast.success(`Profissional ${form.name} cadastrado com sucesso.`);
      reset();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível cadastrar o profissional.',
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
      title="Cadastrar Profissional"
      icon={UserPlus}
      className="max-w-5xl"
      footer={
        <>
          <Button type="button" variant="danger" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="new-professional-form"
            disabled={createProfessional.isPending}
          >
            {createProfessional.isPending ? 'Salvando...' : 'Cadastrar Profissional'}
          </Button>
        </>
      }
    >
      <form
        id="new-professional-form"
        className="flex flex-col gap-6"
        onSubmit={handleSubmit}
      >
        <FormSection title="Dados pessoais">
          <Field label="Nome completo" className="sm:col-span-2">
            <Input
              required
              placeholder="Digite o nome completo"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </Field>
          <Field label="CPF">
            <Input
              value={form.cpf}
              onChange={(e) => set({ cpf: e.target.value })}
              placeholder="Somente números"
            />
          </Field>
          <Field label="RG">
            <Input
              placeholder="Digite o RG"
              value={form.rg}
              onChange={(e) => set({ rg: e.target.value })}
            />
          </Field>
          <Field label="Data de nascimento">
            <Input
              type="date"
              value={form.birthDate}
              onChange={(e) => set({ birthDate: e.target.value })}
            />
          </Field>
        </FormSection>

        <FormSection title="Dados profissionais">
          <Field label="Hospital">
            <HospitalSelect
              value={form.hospitalId ?? ''}
              onChange={(v) => set({ hospitalId: v })}
            />
          </Field>
          <Field label="Cargo">
            <Select
              required
              value={form.cargo}
              onChange={(e) => set({ cargo: e.target.value })}
            >
              <option value="">Selecione um cargo</option>
              {CARGO_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Conselho">
            <Select value={form.council} onChange={(e) => set({ council: e.target.value })}>
              <option value="">Selecione...</option>
              {COUNCIL_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Nº do Conselho">
            <Input
              placeholder="Digite o número"
              value={form.councilNumber}
              onChange={(e) => set({ councilNumber: e.target.value })}
            />
          </Field>
          <Field label="Especialidade" className="sm:col-span-4">
            <Input
              placeholder="Digite a especialidade"
              value={form.specialty}
              onChange={(e) => set({ specialty: e.target.value })}
            />
          </Field>
        </FormSection>

        <FormSection title="Contato">
          <Field label="Telefone celular">
            <Input
              placeholder="(00) 00000-0000"
              value={form.phone}
              onChange={(e) => set({ phone: e.target.value })}
            />
          </Field>
          <Field label="E-mail de contato">
            <Input
              type="email"
              placeholder="exemplo@email.com"
              value={form.email}
              onChange={(e) => set({ email: e.target.value })}
            />
          </Field>
        </FormSection>

        <FormSection title="Endereço">
          <Field label="CEP">
            <Input
              value={form.cep}
              onChange={(e) => set({ cep: e.target.value })}
              placeholder="Somente números"
            />
          </Field>
          <Field label="Número">
            <Input
              placeholder="Digite o número"
              value={form.number}
              onChange={(e) => set({ number: e.target.value })}
            />
          </Field>
          <Field label="UF">
            <Select value={form.state} onChange={(e) => set({ state: e.target.value })}>
              <option value="">Selecione...</option>
              {BRAZIL_STATES.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Bairro">
            <Input
              placeholder="Digite o bairro"
              value={form.neighborhood}
              onChange={(e) => set({ neighborhood: e.target.value })}
            />
          </Field>
          <Field label="Logradouro" className="sm:col-span-2">
            <Input
              placeholder="Digite o logradouro"
              value={form.street}
              onChange={(e) => set({ street: e.target.value })}
            />
          </Field>
          <Field label="Complemento">
            <Input
              placeholder="Opcional"
              value={form.complement}
              onChange={(e) => set({ complement: e.target.value })}
            />
          </Field>
          <Field label="Cidade">
            <Input
              placeholder="Digite a cidade"
              value={form.city}
              onChange={(e) => set({ city: e.target.value })}
            />
          </Field>
        </FormSection>

        {error && <p className="text-sm text-danger">{error}</p>}
      </form>
    </Modal>
  );
}

function EditProfessionalModal({
  professional,
  onClose,
}: {
  professional: Professional | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={!!professional}
      onOpenChange={(next) => !next && onClose()}
      title={professional ? `Editar — ${professional.name}` : ''}
      icon={Pencil}
      className="max-w-5xl"
      footer={
        professional && (
          <>
            <Button type="button" variant="danger" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" form="edit-professional-form">
              Salvar alterações
            </Button>
          </>
        )
      }
    >
      {professional && (
        <EditProfessionalForm
          key={professional.id}
          professional={professional}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function EditProfessionalForm({
  professional,
  onClose,
}: {
  professional: Professional;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CreateProfessionalInput>({
    name: professional.name,
    cpf: professional.cpf ?? '',
    rg: professional.rg ?? '',
    birthDate: professional.birthDate ? professional.birthDate.slice(0, 10) : '',
    hospitalId: professional.hospitalId ?? '',
    cargo: professional.cargo,
    council: professional.council ?? '',
    councilNumber: professional.councilNumber ?? '',
    specialty: professional.specialty ?? '',
    phone: professional.phone ?? '',
    email: professional.email ?? '',
    cep: professional.cep ?? '',
    street: professional.street ?? '',
    number: professional.number ?? '',
    complement: professional.complement ?? '',
    neighborhood: professional.neighborhood ?? '',
    city: professional.city ?? '',
    state: professional.state ?? '',
  });
  const [active, setActive] = useState(professional.active);
  const [error, setError] = useState<string | null>(null);
  const updateProfessional = useUpdateProfessional(professional.id);

  const set = (patch: Partial<CreateProfessionalInput>) =>
    setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await updateProfessional.mutateAsync({
        ...form,
        cpf: form.cpf || undefined,
        rg: form.rg || undefined,
        birthDate: form.birthDate || undefined,
        hospitalId: form.hospitalId || undefined,
        council: form.council || undefined,
        councilNumber: form.councilNumber || undefined,
        specialty: form.specialty || undefined,
        phone: form.phone || undefined,
        email: form.email || undefined,
        cep: form.cep || undefined,
        street: form.street || undefined,
        number: form.number || undefined,
        complement: form.complement || undefined,
        neighborhood: form.neighborhood || undefined,
        city: form.city || undefined,
        state: form.state || undefined,
        active,
      });
      toast.success(`Profissional ${form.name} atualizado.`);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível atualizar o profissional.',
      );
    }
  };

  return (
    <form id="edit-professional-form" className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <FormSection title="Dados pessoais">
        <Field label="Nome completo" className="sm:col-span-2">
          <Input required value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="CPF">
          <Input value={form.cpf} onChange={(e) => set({ cpf: e.target.value })} placeholder="Somente números" />
        </Field>
        <Field label="RG">
          <Input value={form.rg} onChange={(e) => set({ rg: e.target.value })} />
        </Field>
        <Field label="Data de nascimento">
          <Input type="date" value={form.birthDate} onChange={(e) => set({ birthDate: e.target.value })} />
        </Field>
      </FormSection>

      <FormSection title="Dados profissionais">
        <Field label="Hospital">
          <HospitalSelect value={form.hospitalId ?? ''} onChange={(v) => set({ hospitalId: v })} />
        </Field>
        <Field label="Cargo">
          <Select required value={form.cargo} onChange={(e) => set({ cargo: e.target.value })}>
            <option value="">Selecione um cargo</option>
            {CARGO_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Conselho">
          <Select value={form.council} onChange={(e) => set({ council: e.target.value })}>
            <option value="">Selecione...</option>
            {COUNCIL_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Nº do Conselho">
          <Input value={form.councilNumber} onChange={(e) => set({ councilNumber: e.target.value })} />
        </Field>
        <Field label="Especialidade" className="sm:col-span-4">
          <Input value={form.specialty} onChange={(e) => set({ specialty: e.target.value })} />
        </Field>
      </FormSection>

      <FormSection title="Contato">
        <Field label="Telefone celular">
          <Input value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
        </Field>
        <Field label="E-mail de contato">
          <Input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
        </Field>
      </FormSection>

      <FormSection title="Endereço">
        <Field label="CEP">
          <Input value={form.cep} onChange={(e) => set({ cep: e.target.value })} placeholder="Somente números" />
        </Field>
        <Field label="Número">
          <Input value={form.number} onChange={(e) => set({ number: e.target.value })} />
        </Field>
        <Field label="UF">
          <Select value={form.state} onChange={(e) => set({ state: e.target.value })}>
            <option value="">Selecione...</option>
            {BRAZIL_STATES.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Bairro">
          <Input value={form.neighborhood} onChange={(e) => set({ neighborhood: e.target.value })} />
        </Field>
        <Field label="Logradouro" className="sm:col-span-2">
          <Input value={form.street} onChange={(e) => set({ street: e.target.value })} />
        </Field>
        <Field label="Complemento">
          <Input value={form.complement} onChange={(e) => set({ complement: e.target.value })} />
        </Field>
        <Field label="Cidade">
          <Input value={form.city} onChange={(e) => set({ city: e.target.value })} />
        </Field>
      </FormSection>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />
        Profissional ativo
      </label>

      {error && <p className="text-sm text-danger">{error}</p>}
    </form>
  );
}
