'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Building2, Pencil, Plus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/ui/page-header';
import { Field, Input, Select } from '@/components/ui/field';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { ActiveBadge } from '@/components/ui/badge';
import { EmptyState, ErrorMessage, TableSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import { BRAZIL_STATES } from '@/lib/format';
import {
  useCreateHospital,
  useHospitals,
  useUpdateHospital,
  type HospitalInput,
} from '@/lib/queries/hospitals';
import { useAuth } from '@/lib/auth-context';
import type { Hospital } from '@/lib/types';

export default function HospitaisPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useHospitals(page);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Hospital | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestão"
        title="Hospitais e Unidades"
        description="Unidades hospitalares cadastradas na rede."
        action={
          isAdmin && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Novo Hospital
            </Button>
          )
        }
      />

      <Card>
        {isLoading && <TableSkeleton columns={5} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar os hospitais." />
        )}
        {!isLoading && !isError && (!data || data.items.length === 0) && (
          <EmptyState
            icon={Building2}
            title="Nenhum hospital cadastrado"
            description={
              isAdmin
                ? 'Cadastre a primeira unidade para começar.'
                : undefined
            }
          />
        )}
        {!isLoading && !isError && data && data.items.length > 0 && (
          <Table>
            <TableHead>
              <Th>Nome</Th>
              <Th>CNPJ</Th>
              <Th>Telefone</Th>
              <Th>Status</Th>
              {isAdmin && <Th>Ações</Th>}
            </TableHead>
            <TableBody>
              {data.items.map((h) => (
                <Tr key={h.id}>
                  <Td className="font-medium text-foreground">{h.name}</Td>
                  <Td>{h.cnpj ?? '—'}</Td>
                  <Td>{h.phone ?? '—'}</Td>
                  <Td>
                    <ActiveBadge active={h.active} />
                  </Td>
                  {isAdmin && (
                    <Td>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditing(h)}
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

      <CreateHospitalModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <EditHospitalModal hospital={editing} onClose={() => setEditing(null)} />
    </div>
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

const emptyHospitalForm: HospitalInput = {
  name: '',
  corporateName: '',
  cnpj: '',
  cnes: '',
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

function CreateHospitalModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState<HospitalInput>(emptyHospitalForm);
  const [error, setError] = useState<string | null>(null);
  const createHospital = useCreateHospital();

  const set = (patch: Partial<HospitalInput>) =>
    setForm((f) => ({ ...f, ...patch }));

  const reset = () => {
    setForm(emptyHospitalForm);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createHospital.mutateAsync({
        ...form,
        corporateName: form.corporateName || undefined,
        cnpj: form.cnpj || undefined,
        cnes: form.cnes || undefined,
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
      toast.success(`Hospital ${form.name} cadastrado.`);
      reset();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível cadastrar o hospital.',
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
      title="Novo Hospital"
      icon={Building2}
      className="max-w-5xl"
      footer={
        <>
          <Button type="button" variant="danger" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="new-hospital-form" disabled={createHospital.isPending}>
            {createHospital.isPending ? 'Salvando...' : 'Salvar Hospital'}
          </Button>
        </>
      }
    >
      <form id="new-hospital-form" className="flex flex-col gap-6" onSubmit={handleSubmit}>
        <FormSection title="Identificação">
          <Field label="Nome Fantasia" className="sm:col-span-2">
            <Input
              required
              placeholder="Digite o nome fantasia"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </Field>
          <Field label="Razão Social" className="sm:col-span-2">
            <Input
              placeholder="Digite a razão social"
              value={form.corporateName}
              onChange={(e) => set({ corporateName: e.target.value })}
            />
          </Field>
          <Field label="CNPJ">
            <Input
              placeholder="Somente números"
              value={form.cnpj}
              onChange={(e) => set({ cnpj: e.target.value })}
            />
          </Field>
          <Field label="CNES">
            <Input
              placeholder="Digite o código CNES"
              value={form.cnes}
              onChange={(e) => set({ cnes: e.target.value })}
            />
          </Field>
        </FormSection>

        <FormSection title="Contato">
          <Field label="Telefone Principal">
            <Input
              placeholder="(00) 00000-0000"
              value={form.phone}
              onChange={(e) => set({ phone: e.target.value })}
            />
          </Field>
          <Field label="E-mail de Contato">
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
              placeholder="Somente números"
              value={form.cep}
              onChange={(e) => set({ cep: e.target.value })}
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

function EditHospitalModal({
  hospital,
  onClose,
}: {
  hospital: Hospital | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={!!hospital}
      onOpenChange={(next) => !next && onClose()}
      title={hospital ? `Editar — ${hospital.name}` : ''}
      icon={Pencil}
      className="max-w-5xl"
      footer={
        hospital && (
          <>
            <Button type="button" variant="danger" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" form="edit-hospital-form">
              Salvar alterações
            </Button>
          </>
        )
      }
    >
      {hospital && (
        <EditHospitalForm
          key={hospital.id}
          hospital={hospital}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function EditHospitalForm({
  hospital,
  onClose,
}: {
  hospital: Hospital;
  onClose: () => void;
}) {
  const [form, setForm] = useState<HospitalInput>({
    name: hospital.name,
    corporateName: hospital.corporateName ?? '',
    cnpj: hospital.cnpj ?? '',
    cnes: hospital.cnes ?? '',
    phone: hospital.phone ?? '',
    email: hospital.email ?? '',
    cep: hospital.cep ?? '',
    street: hospital.street ?? '',
    number: hospital.number ?? '',
    complement: hospital.complement ?? '',
    neighborhood: hospital.neighborhood ?? '',
    city: hospital.city ?? '',
    state: hospital.state ?? '',
  });
  const [active, setActive] = useState(hospital.active);
  const [error, setError] = useState<string | null>(null);
  const updateHospital = useUpdateHospital(hospital.id);

  const set = (patch: Partial<HospitalInput>) =>
    setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await updateHospital.mutateAsync({
        ...form,
        corporateName: form.corporateName || undefined,
        cnpj: form.cnpj || undefined,
        cnes: form.cnes || undefined,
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
      toast.success(`Hospital ${form.name} atualizado.`);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível atualizar o hospital.',
      );
    }
  };

  return (
    <form id="edit-hospital-form" className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <FormSection title="Identificação">
        <Field label="Nome Fantasia" className="sm:col-span-2">
          <Input required value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Razão Social" className="sm:col-span-2">
          <Input value={form.corporateName} onChange={(e) => set({ corporateName: e.target.value })} />
        </Field>
        <Field label="CNPJ">
          <Input value={form.cnpj} onChange={(e) => set({ cnpj: e.target.value })} />
        </Field>
        <Field label="CNES">
          <Input value={form.cnes} onChange={(e) => set({ cnes: e.target.value })} />
        </Field>
      </FormSection>

      <FormSection title="Contato">
        <Field label="Telefone Principal">
          <Input value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
        </Field>
        <Field label="E-mail de Contato">
          <Input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
        </Field>
      </FormSection>

      <FormSection title="Endereço">
        <Field label="CEP">
          <Input value={form.cep} onChange={(e) => set({ cep: e.target.value })} />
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
        Hospital ativo
      </label>

      {error && <p className="text-sm text-danger">{error}</p>}
    </form>
  );
}
