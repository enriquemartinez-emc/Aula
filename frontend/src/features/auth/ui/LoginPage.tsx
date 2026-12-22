import { GraduationCapIcon } from 'lucide-react';
import { Navigate } from 'react-router';
import { useSession } from '@/hooks/useSession';
import { LoginForm } from './LoginForm';

export function LoginPage() {
  const { session } = useSession();

  if (session.status === 'signed-in') return <Navigate to="/" replace />;

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6 rounded-3xl border bg-card p-6 shadow-sm">
        <header className="space-y-2 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCapIcon aria-hidden className="size-5" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">
            Sign in to Aula
          </h1>
          <p className="text-sm text-muted-foreground">
            Use your student email.
          </p>
        </header>
        <LoginForm />
      </div>
    </main>
  );
}
