'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loading } from '@/components/ui/states';

export default function TriagemRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/triagem');
  }, [router]);

  return <Loading />;
}
