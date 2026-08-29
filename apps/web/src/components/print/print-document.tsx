'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Download, Printer } from 'lucide-react';
import { formatCpf, formatDate, formatDateTime } from '@/lib/format';

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function PrintDocument({
  documentTitle,
  patient,
  issuedAt,
  children,
}: {
  documentTitle: string;
  patient: { name: string; cpf: string; birthDate: string };
  issuedAt: string;
  children: React.ReactNode;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    document.title = `${documentTitle} — ${patient.name}`;
  }, [documentTitle, patient.name]);

  const handleDownload = async () => {
    if (!contentRef.current || downloading) return;
    setDownloading(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      await html2pdf()
        .set({
          margin: 10,
          filename: `${slugify(documentTitle)}-${slugify(patient.name)}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(contentRef.current)
        .save();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-[760px] flex-col bg-white px-10 py-10 text-[#14181f] print:px-0 print:py-0">
      <div className="mb-6 flex items-center justify-end gap-2 print:hidden">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#0a3d68] px-4 py-2.5 text-sm font-semibold text-[#0a3d68] transition-colors hover:bg-[#e7eef4] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {downloading ? 'Gerando PDF...' : 'Baixar PDF'}
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0a3d68] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#072a49]"
        >
          <Printer className="h-4 w-4" />
          Imprimir
        </button>
      </div>

      <div ref={contentRef} className="flex flex-1 flex-col bg-white">
        <header className="flex items-center justify-between gap-4 border-b-2 border-[#0a3d68] pb-4">
          <Image src="/brand/logo-full.png" alt="da Vinci Medical" width={168} height={68} className="h-12 w-auto" />
          <div className="text-right">
            <p className="text-[15px] font-semibold uppercase tracking-wide text-[#0a3d68]">
              {documentTitle}
            </p>
            <p className="text-[12.5px] text-[#5c6270]">Emitido em {formatDateTime(issuedAt)}</p>
          </div>
        </header>

        <section className="mt-5 grid grid-cols-2 gap-x-8 gap-y-1 border-b border-[#e2ddd2] pb-4 text-[13px]">
          <p><span className="font-semibold">Paciente:</span> {patient.name}</p>
          <p><span className="font-semibold">CPF:</span> {formatCpf(patient.cpf)}</p>
          <p><span className="font-semibold">Data de nascimento:</span> {formatDate(patient.birthDate)}</p>
        </section>

        <main className="flex-1 py-8 text-[14px] leading-relaxed">{children}</main>

        <footer className="mt-auto pt-10 text-center text-[12px] text-[#8b90a0]">
          Documento gerado pelo sistema da Vinci Medical — válido mediante assinatura do profissional responsável.
        </footer>
      </div>
    </div>
  );
}

export function SignatureLine({ name, role }: { name: string; role: string }) {
  return (
    <div className="mt-16 flex flex-col items-center gap-1 text-[13px]">
      <div className="w-72 border-t border-[#14181f]" />
      <p className="font-medium">{name}</p>
      <p className="text-[#5c6270]">{role}</p>
    </div>
  );
}
