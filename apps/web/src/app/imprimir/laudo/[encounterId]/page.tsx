'use client';

import { use } from 'react';
import { PrintDocument, SignatureLine } from '@/components/print/print-document';
import { ErrorMessage, Loading } from '@/components/ui/states';
import { useAttendanceDetail } from '@/lib/queries/attendance';

export default function LaudoPrintPage({
  params,
}: {
  params: Promise<{ encounterId: string }>;
}) {
  const { encounterId } = use(params);
  const { data: encounter, isLoading, isError } = useAttendanceDetail(encounterId);

  if (isLoading) return <Loading />;
  if (isError || !encounter || !encounter.internmentRequest) {
    return <ErrorMessage message="Laudo não encontrado." />;
  }

  const { internmentRequest, patient, consultation } = encounter;

  return (
    <PrintDocument
      documentTitle="Laudo de Internação"
      patient={patient}
      issuedAt={internmentRequest.requestedAt}
    >
      <p className="mb-4">
        <span className="font-semibold">Ala solicitada:</span> {internmentRequest.requestedWard}
      </p>

      <p className="whitespace-pre-wrap">
        {internmentRequest.reportContent || 'Nenhum laudo registrado para esta solicitação.'}
      </p>

      <SignatureLine
        name={consultation?.professionalName ?? 'Médico(a) responsável'}
        role="Médico(a) responsável"
      />
    </PrintDocument>
  );
}
