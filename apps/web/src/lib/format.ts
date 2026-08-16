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
};
