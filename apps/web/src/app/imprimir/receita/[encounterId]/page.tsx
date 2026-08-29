'use client';

import { use } from 'react';
import { PrintDocument, SignatureLine } from '@/components/print/print-document';
import { ErrorMessage, Loading } from '@/components/ui/states';
import { useAttendanceDetail } from '@/lib/queries/attendance';

export default function ReceitaPrintPage({
  params,
}: {
  params: Promise<{ encounterId: string }>;
}) {
  const { encounterId } = use(params);
  const { data: encounter, isLoading, isError } = useAttendanceDetail(encounterId);

  if (isLoading) return <Loading />;
  if (isError || !encounter || !encounter.consultation) {
    return <ErrorMessage message="Receita não encontrada." />;
  }

  const { consultation, patient } = encounter;
  const medications = consultation.medications;

  return (
    <PrintDocument
      documentTitle="Receituário"
      patient={patient}
      issuedAt={consultation.completedAt ?? consultation.startedAt}
    >
      {medications.length === 0 ? (
        <p className="text-[#5c6270]">Nenhum medicamento prescrito neste atendimento.</p>
      ) : (
        <ol className="flex flex-col gap-5">
          {medications.map((item, idx) => (
            <li key={item.id} className="flex gap-3">
              <span className="font-semibold text-[#0a3d68]">{idx + 1}.</span>
              <div>
                <p className="font-semibold">
                  {item.medication} <span className="font-normal text-[#5c6270]">— {item.route}</span>
                </p>
                {item.dosage && <p className="text-[13.5px]">{item.dosage}</p>}
                {item.quantity && (
                  <p className="text-[13px] text-[#5c6270]">Quantidade: {item.quantity}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      <SignatureLine name={consultation.professionalName} role="Médico(a) responsável" />
    </PrintDocument>
  );
}
