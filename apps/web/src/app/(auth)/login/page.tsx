'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  CircleCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';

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
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <h1 className="mt-5 font-serif text-2xl font-semibold text-foreground">
              Bem-vindo de volta
            </h1>
            <p className="mt-1 text-sm text-foreground-muted">
              Acesse o painel do{' '}
              <span className="font-semibold text-primary">Da Vinci SAÚDE</span>
            </p>
          </div>

          <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">
                E-mail Corporativo
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@davincisaude.com"
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:bg-surface"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">
                Senha
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-10 text-sm outline-none focus:border-primary focus:bg-surface"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted hover:text-foreground"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground-muted">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="h-4 w-4 rounded border-border"
              />
              Mostrar Senha
            </label>

            {error && <p className="text-sm text-danger">{error}</p>}

            <Button type="submit" disabled={submitting} className="mt-2 w-full">
              {submitting ? 'Entrando...' : 'Acessar Sistema'}
            </Button>
          </form>

          <p className="mt-8 text-center text-xs text-foreground-muted">
            © {new Date().getFullYear()} Da Vinci SAÚDE. Todos os direitos
            reservados.
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-navy md:flex md:flex-col md:justify-center md:px-12 md:py-16">
        <Image
          src="/images/login-hero.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(18,22,44,0.88) 0%, rgba(18,22,44,0.82) 45%, rgba(18,22,44,0.94) 100%), radial-gradient(circle at 15% 15%, rgba(0,112,192,0.35), transparent 45%), radial-gradient(circle at 85% 75%, rgba(204,102,0,0.3), transparent 50%)',
          }}
        />
        <div className="relative flex flex-col gap-6">
          <span className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/80">
            Gestão Hospitalar
          </span>
          <h2 className="font-serif text-4xl font-semibold leading-tight text-white">
            Eficiência clínica e gestão inteligente.
          </h2>
          <p className="max-w-md text-white/70">
            Acompanhe o fluxo do paciente da recepção à alta, com classificação
            de risco, filas em tempo real e indicadores derivados de dados
            reais.
          </p>

          <div className="mt-4 flex gap-4">
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
              <CircleCheck className="h-5 w-5 text-success" />
              <div>
                <p className="text-xs text-white/60">Status do Sistema</p>
                <p className="text-sm font-semibold text-white">Operacional</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-white/60">Segurança</p>
                <p className="text-sm font-semibold text-white">
                  Criptografado
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
