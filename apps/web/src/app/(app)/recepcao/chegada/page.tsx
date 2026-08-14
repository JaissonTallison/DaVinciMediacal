'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { EmptyState, TableSkeleton } from '@/components/ui/states';
import { UserX } from 'lucide-react';
import { ApiError } from '@/lib/api-client';
import { formatCpf, formatDate } from '@/lib/format';
import {
  useCreatePatient,
  usePatientSearch,
  type CreatePatientInput,
} from '@/lib/queries/patients';
import { useRegisterArrival } from '@/lib/queries/reception';
import type { Patient } from '@/lib/types';

export default function ChegadaPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [showNewPatientForm, setShowNewPatientForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: results, isLoading } = usePatientSearch(query);
  const createPatient = useCreatePatient();
  const registerArrival = useRegisterArrival();

  const handleRegisterArrival = async (patient: Patient) => {
    setError(null);
    try {
      await registerArrival.mutateAsync(patient.id);
      router.push('/recepcao');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível registrar a chegada.',
      );
    }
  };

  const handleCreateAndRegister = async (input: CreatePatientInput) => {
    setError(null);
    try {
      const patient = await createPatient.mutateAsync(input);
      await registerArrival.mutateAsync(patient.id);
      router.push('/recepcao');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível cadastrar o paciente.',
      );
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-serif text-2xl font-semibold text-foreground">
        Registrar Chegada
      </h1>

      {error && (
        <div className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <Card>
        <CardHeader title="Buscar paciente existente" />
        <CardBody className="flex flex-col gap-4">
          <Field label="Nome, CPF ou SUS">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Digite para buscar..."
            />
          </Field>

          {isLoading && <TableSkeleton columns={4} rows={2} />}

          {!isLoading && query && (results?.length ?? 0) === 0 && (
            <EmptyState
              icon={UserX}
              title="Nenhum paciente encontrado"
              description="Cadastre um novo paciente abaixo."
            />
          )}

          {!isLoading && (results?.length ?? 0) > 0 && (
            <Table>
              <TableHead>
                <Th>Nome</Th>
                <Th>CPF</Th>
                <Th>Nascimento</Th>
                <Th>Ação</Th>
              </TableHead>
              <TableBody>
                {results!.map((patient) => (
                  <Tr key={patient.id}>
                    <Td>{patient.name}</Td>
                    <Td>{formatCpf(patient.cpf)}</Td>
                    <Td>{formatDate(patient.birthDate)}</Td>
                    <Td>
                      <Button
                        size="sm"
                        disabled={registerArrival.isPending}
                        onClick={() => handleRegisterArrival(patient)}
                      >
                        Registrar Chegada
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </TableBody>
            </Table>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Cadastrar novo paciente"
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowNewPatientForm((v) => !v)}
            >
              {showNewPatientForm ? 'Ocultar' : 'Novo paciente'}
            </Button>
          }
        />
        {showNewPatientForm && (
          <CardBody>
            <NewPatientForm
              submitting={createPatient.isPending || registerArrival.isPending}
              onSubmit={handleCreateAndRegister}
            />
          </CardBody>
        )}
      </Card>
    </div>
  );
}

function NewPatientForm({
  submitting,
  onSubmit,
}: {
  submitting: boolean;
  onSubmit: (input: CreatePatientInput) => void;
}) {
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [susNumber, setSusNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');

  return (
    <form
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          name,
          cpf,
          susNumber: susNumber || undefined,
          birthDate,
          phone: phone || undefined,
        });
      }}
    >
      <Field label="Nome completo">
        <Input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <Field label="CPF">
        <Input
          required
          value={cpf}
          onChange={(e) => setCpf(e.target.value)}
          placeholder="Somente números"
        />
      </Field>
      <Field label="Número do SUS (opcional)">
        <Input
          value={susNumber}
          onChange={(e) => setSusNumber(e.target.value)}
        />
      </Field>
      <Field label="Data de nascimento">
        <Input
          required
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
        />
      </Field>
      <Field label="Telefone (opcional)">
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </Field>
      <div className="flex items-end sm:col-span-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Registrando...' : 'Cadastrar e Registrar Chegada'}
        </Button>
      </div>
    </form>
  );
}
