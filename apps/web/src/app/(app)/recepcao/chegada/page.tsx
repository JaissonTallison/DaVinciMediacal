'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, UserPlus, UserX } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/ui/page-header';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { SearchInput } from '@/components/ui/search-input';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState, TableSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import {
  ARRIVAL_TYPE_LABELS,
  BRAZIL_STATES,
  formatCpf,
  formatDate,
  RACE_LABELS,
  SEX_LABELS,
} from '@/lib/format';
import {
  fetchAddressByCep,
  lookupPatientByCpf,
  useCreatePatient,
  usePatientSearch,
  type CreatePatientInput,
  type PatientPrefill,
} from '@/lib/queries/patients';
import { useRegisterArrival } from '@/lib/queries/reception';
import type {
  ArrivalType,
  Patient,
  PatientRace,
  PatientSex,
} from '@/lib/types';

const ARRIVAL_TYPE_OPTIONS: ArrivalType[] = [
  'ESPONTANEA',
  'RETORNO_AGENDADO',
  'ENCAMINHAMENTO',
  'AMBULANCIA_EMERGENCIA',
];

export default function ChegadaPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [arrivalType, setArrivalType] = useState<ArrivalType>('ESPONTANEA');
  const [receptionNotes, setReceptionNotes] = useState('');

  const { data: searchResult, isLoading } = usePatientSearch(query, page);
  const results = searchResult?.items;
  const createPatient = useCreatePatient();
  const registerArrival = useRegisterArrival();

  const handleRegisterArrival = async (patient: Patient) => {
    setError(null);
    try {
      await registerArrival.mutateAsync({
        patientId: patient.id,
        arrivalType,
        receptionNotes: receptionNotes || undefined,
      });
      toast.success(`Chegada registrada para ${patient.name}.`);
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
      await registerArrival.mutateAsync({
        patientId: patient.id,
        arrivalType,
        receptionNotes: receptionNotes || undefined,
      });
      toast.success(
        `Paciente ${patient.name} cadastrado e chegada registrada.`,
      );
      setShowNewPatientModal(false);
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
      <PageHeader
        eyebrow="Recepção"
        title="Registrar Chegada"
        description="Busque um paciente já cadastrado ou registre um novo atendimento."
        action={
          <Button onClick={() => setShowNewPatientModal(true)}>
            <UserPlus className="h-4 w-4" />
            Cadastrar Paciente
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <Card>
        <CardHeader title="Dados da chegada" />
        <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Tipo de chegada">
            <Select
              value={arrivalType}
              onChange={(e) => setArrivalType(e.target.value as ArrivalType)}
            >
              {ARRIVAL_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {ARRIVAL_TYPE_LABELS[type]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Observações da recepção" className="sm:col-span-2">
            <Textarea
              value={receptionNotes}
              onChange={(e) => setReceptionNotes(e.target.value)}
              placeholder="Opcional"
            />
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Buscar paciente existente" />
        <CardBody className="flex flex-col gap-4">
          <SearchInput
            label="Nome, CPF ou SUS"
            placeholder="Digite para buscar..."
            value={search}
            onChange={setSearch}
            onSearch={() => {
              setQuery(search);
              setPage(1);
            }}
            onClear={() => {
              setSearch('');
              setQuery('');
              setPage(1);
            }}
          />

          {isLoading && <TableSkeleton columns={4} rows={2} />}

          {!isLoading && query && (results?.length ?? 0) === 0 && (
            <EmptyState
              icon={UserX}
              title="Nenhum paciente encontrado"
              description="Cadastre um novo paciente pelo botão no topo da página."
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

        {searchResult && searchResult.total > 0 && (
          <Pagination
            page={searchResult.page}
            pageSize={searchResult.pageSize}
            total={searchResult.total}
            totalPages={searchResult.totalPages}
            onPageChange={setPage}
          />
        )}
      </Card>

      <Modal
        open={showNewPatientModal}
        onOpenChange={setShowNewPatientModal}
        title="Cadastrar novo paciente"
        description="A chegada é registrada automaticamente após o cadastro."
        icon={UserPlus}
        className="max-w-5xl"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowNewPatientModal(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              form="new-patient-form"
              disabled={createPatient.isPending || registerArrival.isPending}
            >
              {createPatient.isPending || registerArrival.isPending
                ? 'Registrando...'
                : 'Cadastrar e Registrar Chegada'}
            </Button>
          </>
        }
      >
        <NewPatientForm
          onSubmit={handleCreateAndRegister}
          onRegisterExisting={(patient) => {
            setShowNewPatientModal(false);
            void handleRegisterArrival(patient);
          }}
          registering={registerArrival.isPending}
        />
      </Modal>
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
      <p className="text-[12.5px] font-semibold uppercase tracking-wide text-foreground-muted border-b border-border pb-2">
        {title}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">{children}</div>
    </div>
  );
}

type CpfLookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'invalid' }
  | { status: 'existing'; patient: Patient }
  | { status: 'prefilled'; sourceName: string }
  | { status: 'not-found'; susUnavailable: boolean }
  | { status: 'error'; message: string };

function CpfLookupMessage({
  state,
  onRegisterExisting,
  registering,
}: {
  state: CpfLookupState;
  onRegisterExisting: (patient: Patient) => void;
  registering: boolean;
}) {
  const box = 'sm:col-span-4 rounded-lg px-4 py-3 text-[13.5px]';
  switch (state.status) {
    case 'loading':
      return (
        <div
          className={`${box} flex items-center gap-2 bg-primary-soft text-primary`}
        >
          <Loader2 className="h-4 w-4 animate-spin" />
          Consultando CPF...
        </div>
      );
    case 'invalid':
      return (
        <div className={`${box} bg-danger-soft text-danger`}>CPF inválido.</div>
      );
    case 'existing':
      return (
        <div
          className={`${box} flex flex-wrap items-center justify-between gap-3 bg-warning-soft text-foreground`}
        >
          <span>
            Paciente já cadastrado: <strong>{state.patient.name}</strong>{' '}
            (nascimento {formatDate(state.patient.birthDate)}).
          </span>
          <Button
            type="button"
            size="sm"
            disabled={registering}
            onClick={() => onRegisterExisting(state.patient)}
          >
            Registrar chegada deste paciente
          </Button>
        </div>
      );
    case 'prefilled':
      return (
        <div className={`${box} bg-success-soft text-success`}>
          Dados preenchidos automaticamente pelo {state.sourceName}. Confira
          antes de salvar.
        </div>
      );
    case 'not-found':
      return (
        <div className={`${box} bg-primary-soft text-foreground-muted`}>
          {state.susUnavailable
            ? 'CPF não cadastrado nesta unidade e a consulta ao SUS está indisponível no momento. Preencha os dados manualmente.'
            : 'CPF não cadastrado nesta unidade. Preencha os dados do novo paciente.'}
        </div>
      );
    case 'error':
      return (
        <div className={`${box} bg-danger-soft text-danger`}>
          {state.message}
        </div>
      );
    default:
      return null;
  }
}

function NewPatientForm({
  onSubmit,
  onRegisterExisting,
  registering,
}: {
  onSubmit: (input: CreatePatientInput) => void;
  onRegisterExisting: (patient: Patient) => void;
  registering: boolean;
}) {
  const [name, setName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [cpf, setCpf] = useState('');
  const [rg, setRg] = useState('');
  const [susNumber, setSusNumber] = useState('');
  const [medicalRecordNumber, setMedicalRecordNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState<PatientSex | ''>('');
  const [race, setRace] = useState<PatientRace | ''>('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [cpfLookup, setCpfLookup] = useState<CpfLookupState>({
    status: 'idle',
  });
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState<string | undefined>();
  // Evita que uma resposta antiga sobrescreva a de um CPF/CEP digitado depois.
  const latestCpf = useRef('');
  const latestCep = useRef('');

  const applyPrefill = (data: PatientPrefill) => {
    if (data.name) setName(data.name);
    if (data.motherName) setMotherName(data.motherName);
    if (data.rg) setRg(data.rg);
    if (data.susNumber) setSusNumber(data.susNumber);
    if (data.birthDate) setBirthDate(data.birthDate.slice(0, 10));
    if (data.sex) setSex(data.sex);
    if (data.race) setRace(data.race);
    if (data.phone) setPhone(data.phone);
    if (data.email) setEmail(data.email);
    if (data.cep) setCep(data.cep);
    if (data.street) setStreet(data.street);
    if (data.number) setNumber(data.number);
    if (data.complement) setComplement(data.complement);
    if (data.neighborhood) setNeighborhood(data.neighborhood);
    if (data.city) setCity(data.city);
    if (data.state) setState(data.state);
  };

  const handleCpfChange = async (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    setCpf(digits);
    latestCpf.current = digits;
    if (digits.length < 11) {
      setCpfLookup({ status: 'idle' });
      return;
    }
    setCpfLookup({ status: 'loading' });
    try {
      const result = await lookupPatientByCpf(digits);
      if (latestCpf.current !== digits) return;
      if (result.source === 'LOCAL') {
        setCpfLookup({ status: 'existing', patient: result.patient });
      } else if (result.source === 'SUS') {
        applyPrefill(result.data);
        setCpfLookup({ status: 'prefilled', sourceName: result.sourceName });
      } else {
        setCpfLookup({
          status: 'not-found',
          susUnavailable: result.susUnavailable,
        });
      }
    } catch (err) {
      if (latestCpf.current !== digits) return;
      if (err instanceof ApiError && err.status === 400) {
        setCpfLookup({ status: 'invalid' });
      } else {
        setCpfLookup({
          status: 'error',
          message:
            'Não foi possível consultar o CPF. Preencha os dados manualmente.',
        });
      }
    }
  };

  const handleCepChange = async (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    setCep(digits);
    setCepError(undefined);
    latestCep.current = digits;
    if (digits.length < 8) return;
    setCepLoading(true);
    try {
      const address = await fetchAddressByCep(digits);
      if (latestCep.current !== digits) return;
      if (!address) {
        setCepError('CEP não encontrado.');
        return;
      }
      if (address.street) setStreet(address.street);
      if (address.neighborhood) setNeighborhood(address.neighborhood);
      if (address.city) setCity(address.city);
      if (address.state) setState(address.state);
      if (address.complement && !complement) setComplement(address.complement);
    } catch {
      if (latestCep.current === digits) {
        setCepError(
          'Não foi possível buscar o CEP. Preencha o endereço manualmente.',
        );
      }
    } finally {
      if (latestCep.current === digits) setCepLoading(false);
    }
  };

  return (
    <form
      id="new-patient-form"
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          name,
          motherName: motherName || undefined,
          cpf,
          rg: rg || undefined,
          susNumber: susNumber || undefined,
          medicalRecordNumber: medicalRecordNumber || undefined,
          birthDate,
          sex: sex || undefined,
          race: race || undefined,
          phone: phone || undefined,
          email: email || undefined,
          cep: cep || undefined,
          street: street || undefined,
          number: number || undefined,
          complement: complement || undefined,
          neighborhood: neighborhood || undefined,
          city: city || undefined,
          state: state || undefined,
        });
      }}
    >
      <FormSection title="Dados pessoais">
        <Field label="CPF" className="sm:col-span-2">
          <Input
            required
            inputMode="numeric"
            autoFocus
            value={cpf}
            onChange={(e) => void handleCpfChange(e.target.value)}
            placeholder="Somente números"
          />
        </Field>
        <CpfLookupMessage
          state={cpfLookup}
          onRegisterExisting={onRegisterExisting}
          registering={registering}
        />
        <Field label="Nome completo" className="sm:col-span-2">
          <Input
            required
            placeholder="Digite o nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Nome da mãe" className="sm:col-span-2">
          <Input
            placeholder="Digite o nome da mãe"
            value={motherName}
            onChange={(e) => setMotherName(e.target.value)}
          />
        </Field>
        <Field label="RG">
          <Input
            placeholder="Digite o RG"
            value={rg}
            onChange={(e) => setRg(e.target.value)}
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
        <Field label="Sexo">
          <Select
            value={sex}
            onChange={(e) => setSex(e.target.value as PatientSex)}
          >
            <option value="">Selecione...</option>
            {Object.entries(SEX_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Raça/Etnia">
          <Select
            value={race}
            onChange={(e) => setRace(e.target.value as PatientRace)}
          >
            <option value="">Selecione...</option>
            {Object.entries(RACE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
      </FormSection>

      <FormSection title="Contato e documentos">
        <Field label="Telefone celular">
          <Input
            placeholder="(00) 00000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Field>
        <Field label="E-mail">
          <Input
            type="email"
            placeholder="exemplo@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Nº Cartão SUS">
          <Input
            placeholder="Digite o nº do Cartão SUS"
            value={susNumber}
            onChange={(e) => setSusNumber(e.target.value)}
          />
        </Field>
        <Field label="Nº do Prontuário">
          <Input
            placeholder="Digite o nº do prontuário"
            value={medicalRecordNumber}
            onChange={(e) => setMedicalRecordNumber(e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Endereço">
        <Field
          label={cepLoading ? 'CEP (buscando endereço...)' : 'CEP'}
          error={cepError}
        >
          <Input
            inputMode="numeric"
            value={cep}
            onChange={(e) => void handleCepChange(e.target.value)}
            placeholder="Somente números"
          />
        </Field>
        <Field label="Número">
          <Input
            placeholder="Digite o número"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
          />
        </Field>
        <Field label="UF">
          <Select value={state} onChange={(e) => setState(e.target.value)}>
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
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
          />
        </Field>
        <Field label="Logradouro" className="sm:col-span-2">
          <Input
            placeholder="Digite o logradouro"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
          />
        </Field>
        <Field label="Complemento">
          <Input
            placeholder="Opcional"
            value={complement}
            onChange={(e) => setComplement(e.target.value)}
          />
        </Field>
        <Field label="Cidade">
          <Input
            placeholder="Digite a cidade"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </Field>
      </FormSection>
    </form>
  );
}
