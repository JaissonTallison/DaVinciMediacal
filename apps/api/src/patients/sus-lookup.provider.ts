import { Injectable } from '@nestjs/common';

/**
 * Dados cadastrais vindos de uma base externa (ex.: CadSUS) usados para
 * pré-preencher o cadastro de paciente. Todos os campos são opcionais porque
 * cada fonte devolve um subconjunto diferente.
 */
export interface SusPatientData {
  name?: string;
  motherName?: string;
  susNumber?: string;
  birthDate?: string; // YYYY-MM-DD
  sex?: 'MASCULINO' | 'FEMININO' | 'OUTRO';
  race?:
    'BRANCA' | 'PRETA' | 'PARDA' | 'AMARELA' | 'INDIGENA' | 'NAO_INFORMADA';
  phone?: string;
  email?: string;
  cep?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export interface SusLookupProvider {
  /** Nome exibido na tela como origem dos dados. */
  readonly sourceName: string;
  isEnabled(): boolean;
  findByCpf(cpf: string): Promise<SusPatientData | null>;
}

export const SUS_LOOKUP_PROVIDER = Symbol('SUS_LOOKUP_PROVIDER');

/**
 * Provedor padrão: nenhuma base externa configurada.
 *
 * A consulta à base nacional (CadSUS, serviço PDQ do DATASUS) exige
 * credenciamento do estabelecimento junto ao DATASUS. Quando houver
 * credencial, implemente um SusLookupProvider para o CadSUS e registre-o
 * no PatientsModule no lugar deste.
 */
@Injectable()
export class DisabledSusLookupProvider implements SusLookupProvider {
  readonly sourceName = 'CadSUS';

  isEnabled() {
    return false;
  }

  findByCpf(): Promise<SusPatientData | null> {
    return Promise.resolve(null);
  }
}
