'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Eye,
  EyeOff,
  FileClock,
  Lock,
  Mail,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Activity,
    title: 'Filas em tempo real',
    description: 'Recepção, triagem e atendimento sempre atualizados.',
  },
  {
    icon: ShieldAlert,
    title: 'Classificação de risco',
    description: 'Protocolo de cores aplicado a cada paciente.',
  },
  {
    icon: FileClock,
    title: 'Histórico completo',
    description: 'Cada etapa do atendimento, preservada e rastreável.',
  },
];

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user, router]);

  if (user) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível entrar.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-2">
      <div className="flex items-center justify-center bg-surface px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center text-center">
            <Image
              src="/brand/logo-full.png"
              alt="da Vinci Medical"
              width={220}
              height={90}
              priority
              className="h-auto w-52"
            />
            <h1 className="mt-6 text-[26px] font-semibold tracking-tight text-foreground">
              Bem-vindo de volta
            </h1>
            <p className="mt-1.5 text-[14.5px] text-foreground-muted">
              Entre com sua conta para acessar o painel da unidade.
            </p>
          </div>

          <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit}>
            <div>
              <label className="mb-1.5 block text-[14.5px] font-medium text-foreground">
                E-mail
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-foreground-muted" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@empresa.com"
                  className="min-h-12 w-full rounded-lg border border-border bg-background py-3 pl-10 pr-3 text-[15px] outline-none focus:border-primary focus:bg-surface"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                <label className="block text-[14.5px] font-medium text-foreground">
                  Senha
                </label>
                <span className="text-[13px] text-foreground-muted">
                  Fale com o administrador para redefinir
                </span>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-foreground-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-12 w-full rounded-lg border border-border bg-background py-3 pl-10 pr-11 text-[15px] outline-none focus:border-primary focus:bg-surface"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-foreground-muted hover:bg-surface-sunken hover:text-foreground"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4.5 w-4.5" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
            </div>

            {error && <p className="text-[14.5px] text-danger">{error}</p>}

            <Button type="submit" disabled={submitting} className="mt-1 w-full">
              {submitting ? 'Entrando...' : 'Acessar Sistema'}
            </Button>
          </form>

          <p className="mt-8 text-center text-[13px] text-foreground-muted">
            © {new Date().getFullYear()} da Vinci Medical. Todos os direitos
            reservados.
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-navy md:flex md:flex-col md:justify-center md:px-12 md:py-16">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src="/images/login-hero.jpg"
            alt=""
            fill
            priority
            sizes="50vw"
            className="animate-ken-burns object-cover"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,18,32,0.6) 0%, rgba(11,18,32,0.45) 45%, rgba(11,18,32,0.78) 100%), radial-gradient(circle at 15% 15%, rgba(10,95,180,0.3), transparent 45%), radial-gradient(circle at 85% 75%, rgba(194,84,10,0.25), transparent 50%)',
          }}
        />
        <div className="animate-fade-in-up relative flex flex-col gap-6">
          <span className="w-fit rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-semibold uppercase tracking-wide text-white/80">
            Cuidado com precisão
          </span>
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-white">
            Da recepção à alta, cada passo com precisão.
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-white/70">
            O da Vinci Medical acompanha o paciente em tempo real — triagem,
            classificação de risco, atendimento, observação e internação — em um
            só fluxo, sem retrabalho e sem papel.
          </p>

          <div className="mt-4 flex flex-col gap-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-3.5 rounded-xl bg-white/10 px-4 py-3.5 backdrop-blur-sm"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10">
                    <Icon className="h-5 w-5 text-white" />
                  </span>
                  <div>
                    <p className="text-[14.5px] font-semibold text-white">
                      {feature.title}
                    </p>
                    <p className="text-[13px] text-white/60">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
