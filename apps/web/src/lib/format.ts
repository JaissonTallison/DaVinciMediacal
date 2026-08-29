export function normalizeSearchTerm(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function calculateAge(birthDateIso: string): number {
  const birthDate = new Date(birthDateIso);
  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDiff = now.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
}

export function formatElapsed(sinceIso: string): string {
  const since = new Date(sinceIso).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - since);
  const totalMinutes = Math.floor(diffMs / 60000);

  if (totalMinutes < 1) return 'agora mesmo';
  if (totalMinutes < 60) return `${totalMinutes} min`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours < 24) {
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCpf(cpf: string): string {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) return cpf;
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export const RISK_LABELS: Record<string, string> = {
  VERMELHO: 'Vermelho',
  LARANJA: 'Laranja',
  AMARELO: 'Amarelo',
  VERDE: 'Verde',
  AZUL: 'Azul',
};

export const RISK_URGENCY_LABELS: Record<string, string> = {
  VERMELHO: 'Emergência',
  LARANJA: 'Muito Urgente',
  AMARELO: 'Urgente',
  VERDE: 'Pouco Urgente',
  AZUL: 'Não Urgente',
};

export const STATUS_LABELS: Record<string, string> = {
  RECEPCAO: 'Recepção',
  AGUARDANDO_TRIAGEM: 'Aguardando triagem',
  EM_TRIAGEM: 'Em triagem',
  AGUARDANDO_ATENDIMENTO: 'Aguardando atendimento',
  EM_ATENDIMENTO: 'Em atendimento',
  EM_OBSERVACAO: 'Em observação',
  AGUARDANDO_INTERNACAO: 'Aguardando internação',
  FINALIZADO: 'Finalizado',
};

export const OUTCOME_LABELS: Record<string, string> = {
  ALTA: 'Alta',
  OBSERVACAO: 'Encaminhado para observação',
  INTERNACAO: 'Encaminhado para internação',
};

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador(a)',
  RECEPCIONISTA: 'Recepcionista',
  ENFERMEIRO: 'Enfermeiro(a)',
  MEDICO: 'Médico(a)',
  GESTOR: 'Gestor(a)',
  FARMACEUTICO: 'Farmacêutico(a)',
  DENTISTA: 'Dentista',
};

export const DENTAL_DEMAND_LABELS: Record<string, string> = {
  LIVRE: 'Demanda Livre',
  AGENDADA: 'Demanda Agendada',
};

export const DENTAL_STATUS_LABELS: Record<string, string> = {
  AGUARDANDO: 'Aguardando',
  EM_ATENDIMENTO: 'Em Atendimento',
  FINALIZADO: 'Finalizado',
};

export const DAY_LABELS: Record<string, string> = {
  SEGUNDA: 'Segunda-feira',
  TERCA: 'Terça-feira',
  QUARTA: 'Quarta-feira',
  QUINTA: 'Quinta-feira',
  SEXTA: 'Sexta-feira',
  SABADO: 'Sábado',
  DOMINGO: 'Domingo',
};

export const SEX_LABELS: Record<string, string> = {
  MASCULINO: 'Masculino',
  FEMININO: 'Feminino',
  OUTRO: 'Outro',
};

export const RACE_LABELS: Record<string, string> = {
  BRANCA: 'Branca',
  PRETA: 'Preta',
  PARDA: 'Parda',
  AMARELA: 'Amarela',
  INDIGENA: 'Indígena',
  NAO_INFORMADA: 'Não informada',
};

export const BRAZIL_STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export const CARGO_OPTIONS = [
  'Administrador(a) Hospitalar',
  'Analista de Sistemas',
  'Assistente Social',
  'Auxiliar Administrativo',
  'Auxiliar de Enfermagem',
  'Auxiliar de Higienização',
  'Biomédico(a)',
  'Cirurgião(ã)-Dentista',
  'Copeiro(a)',
  'Diretor(a) Hospitalar',
  'Enfermeiro(a) (Nível Superior)',
  'Enfermeiro(a) Chefe',
  'Enfermeiro(a) Obstetra',
  'Farmacêutico(a) Hospitalar',
  'Faturista Hospitalar',
  'Fisioterapeuta',
  'Gerente de RH',
  'Gerente Financeiro',
  'Maqueiro',
  'Médico(a) Anestesista',
  'Médico(a) Cardiologista',
  'Médico(a) Cirurgião(ã) Geral',
  'Médico(a) Clínico Geral',
  'Médico(a) Ginecologista/Obstetra',
  'Médico(a) Ortopedista',
  'Médico(a) Pediatra',
  'Médico(a) Plantonista',
  'Médico(a) Residente',
  'Motorista de Ambulância',
  'Nutricionista',
  'Psicólogo(a) Hospitalar',
  'Recepcionista',
  'Segurança',
  'Técnico(a) de Enfermagem',
  'Técnico(a) de Laboratório',
  'Técnico(a) de Radiologia',
  'Técnico(a) de TI',
];

export const COUNCIL_OPTIONS = ['CRM', 'COREN', 'CRP', 'CRO', 'CREFITO', 'OUTRO'];

export const MEDICATION_ROUTE_OPTIONS = [
  'Oral',
  'Intravenosa (IV)',
  'Intramuscular (IM)',
  'Subcutânea (SC)',
  'Sublingual',
  'Tópica',
  'Retal',
  'Inalatória',
  'Oftálmica',
  'Nasal',
  'Outra',
];

export const ARRIVAL_TYPE_LABELS: Record<string, string> = {
  ESPONTANEA: 'Espontânea',
  RETORNO_AGENDADO: 'Retorno Agendado',
  ENCAMINHAMENTO: 'Encaminhamento',
  AMBULANCIA_EMERGENCIA: 'Ambulância / Emergência',
};

export const ARRIVAL_URGENCY_LABELS: Record<string, string> = {
  ESPONTANEA: 'Moderado',
  RETORNO_AGENDADO: 'Pouco Urgente',
  ENCAMINHAMENTO: 'Moderado',
  AMBULANCIA_EMERGENCIA: 'Muito Urgente',
};

export function formatAddress(patient: {
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  cep: string | null;
}): string {
  const parts: string[] = [];
  if (patient.street) {
    let line = patient.street;
    if (patient.number) line += `, ${patient.number}`;
    if (patient.complement) line += ` (${patient.complement})`;
    parts.push(line);
  }
  if (patient.neighborhood) parts.push(patient.neighborhood);
  if (patient.city || patient.state) {
    parts.push([patient.city, patient.state].filter(Boolean).join('/'));
  }
  if (parts.length === 0) return 'Endereço não informado';
  let result = parts.join(' - ');
  if (patient.cep) result += ` (CEP: ${patient.cep})`;
  return result;
}
