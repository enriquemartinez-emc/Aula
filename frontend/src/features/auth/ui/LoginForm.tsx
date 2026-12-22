import { Button } from '@ui-sdk/react/button';
import { Field, FieldError, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from '@ui-sdk/react/password-input';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useLogin } from '../hooks/useLogin';

// ui-sdk brings behaviour and no styles: these follow the shadcn theme.
const BOX =
  'h-9 w-full rounded-2xl border border-transparent bg-input/50 px-2.5 text-sm transition-colors';
const INPUT = cn(
  BOX,
  'outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive',
);
const ERROR = 'text-xs text-destructive';

export function LoginForm() {
  const { submit, isSubmitting, error } = useLogin();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
    >
      <Field name="email" className="space-y-1.5">
        <FieldLabel className="text-sm font-medium">Email</FieldLabel>
        <Input
          type="email"
          required
          maxLength={254}
          autoComplete="username"
          className={INPUT}
        />
        <FieldError match="valueMissing" className={ERROR}>
          Enter your email address.
        </FieldError>
        <FieldError match="typeMismatch" className={ERROR}>
          Enter a valid email address.
        </FieldError>
      </Field>

      <Field name="password" className="space-y-1.5">
        <FieldLabel className="text-sm font-medium">Password</FieldLabel>
        <PasswordInput
          name="password"
          required
          className={cn(
            BOX,
            'flex items-center gap-1 pr-1 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30',
          )}
        >
          <PasswordInputControl
            maxLength={128}
            className="min-w-0 flex-1 bg-transparent outline-none"
          />
          <PasswordInputToggle
            aria-label="Show password"
            className="rounded-xl p-1.5 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {(state) =>
              state.visible ? (
                <EyeOffIcon aria-hidden className="size-4" />
              ) : (
                <EyeIcon aria-hidden className="size-4" />
              )
            }
          </PasswordInputToggle>
        </PasswordInput>
        <FieldError match="valueMissing" className={ERROR}>
          Enter your password.
        </FieldError>
      </Field>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        focusableWhenDisabled
        className={cn(buttonVariants(), 'h-9 w-full')}
      >
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
