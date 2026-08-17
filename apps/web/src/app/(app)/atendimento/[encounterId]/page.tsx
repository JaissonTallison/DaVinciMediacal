'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loading } from '@/components/ui/states';

export default function AtendimentoRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/atendimento');
  }, [router]);

  return <Loading />;
}
