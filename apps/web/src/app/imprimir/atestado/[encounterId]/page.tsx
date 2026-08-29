'use client';

import { use } from 'react';
import { PrintDocument, SignatureLine } from '@/components/print/print-document';
import { ErrorMessage, Loading } from '@/components/ui/states';
import { formatDate } from '@/lib/format';
import { useAttendanceDetail } from '@/lib/queries/attendance';

export default function AtestadoPrintPage({
  params,
}: {
  params: Promise<{ encounterId: string }>;
}) {
  const { encounterId } = use(params);
  const { data: encounter, isLoading, isError } = useAttendanceDetail(encounterId);

  if (isLoading) return <Loading />;
  if (isError || !encounter || !encounter.consultation?.certificate) {
    return <ErrorMessage message="Atestado não encontrado." />;
  }

  const { consultation, patient } = encounter;
  const certificate = consultation.certificate!;
  const issuedAt = consultation.completedAt ?? consultation.startedAt;

  return (
    <PrintDocument documentTitle="Atestado Médico" patient={patient} issuedAt={issuedAt}>
      <p>
        Atesto para os devidos fins que o(a) paciente <strong>{patient.name}</strong>{' '}
        esteve sob cuidados médicos em {formatDate(issuedAt)}
        {certificate.daysOff != null && (
          <>
            , necessitando de <strong>{certificate.daysOff} dia(s)</strong> de afastamento de
            suas atividades a partir desta data
          </>
        )}
        {certificate.cid && (
          <>
            , CID: <strong>{certificate.cid}</strong>
          </>
        )}
        .
      </p>

      {certificate.content && (
        <p className="mt-4 whitespace-pre-wrap">{certificate.content}</p>
      )}

      <SignatureLine name={consultation.professionalName} role="Médico(a) responsável" />
    </PrintDocument>
  );
}
